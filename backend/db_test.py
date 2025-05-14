"""
Database testing module for testing database connections and operations from main.py

This script tests:
1. Database connection
2. User CRUD operations
3. Password hashing and verification
4. JWT token creation and validation
5. User authentication
"""

import os
import sys
from datetime import datetime, timedelta
from sqlalchemy import create_engine, text
from sqlalchemy.orm import sessionmaker
from dotenv import load_dotenv

# Import database-related components from main.py
sys.path.append(os.path.dirname(os.path.abspath(__file__)))
from main import (
    User, Base, get_password_hash, verify_password, 
    authenticate_user, create_access_token
)

# Load environment variables
load_dotenv()

# Set up test database connection
TEST_DB_HOST = os.getenv("DB_HOST", "db")
TEST_DB_PORT = os.getenv("DB_PORT", "5432")
TEST_DB_USER = os.getenv("DB_USER", "postgres")
TEST_DB_PASSWORD = os.getenv("DB_PASSWORD", "postgres")
TEST_DB_NAME = os.getenv("DB_NAME", "user_preferences_db")
TEST_DATABASE_URL = f"postgresql://{TEST_DB_USER}:{TEST_DB_PASSWORD}@{TEST_DB_HOST}:{TEST_DB_PORT}/{TEST_DB_NAME}"

# Test data
TEST_USER_EMAIL = "test_user@example.com"
TEST_USER_PASSWORD = "test_password123"
TEST_USER_COLORBLIND_TYPE = "deuteranopia"
TEST_USER_FONT_SIZE = 16
TEST_USER_TRANSPORTATION_MODE = "metro"

def print_test_header(test_name):
    """Print a header for a test case"""
    print("\n" + "=" * 80)
    print(f"TEST: {test_name}")
    print("=" * 80)

def print_test_result(success, message=""):
    """Print test result with colorful indicators"""
    if success:
        print("✅ PASSED:", message)
    else:
        print("❌ FAILED:", message)

def test_db_connection():
    """Test database connection"""
    print_test_header("Database Connection")
    
    try:
        # Create a test engine
        engine = create_engine(TEST_DATABASE_URL)
        
        # Try to connect and execute a simple query
        with engine.connect() as conn:
            result = conn.execute(text("SELECT 1")).scalar()
            print_test_result(True, f"Connected to database successfully. Query result: {result}")
        
        return engine
    except Exception as e:
        print_test_result(False, f"Failed to connect to database: {e}")
        return None

def setup_test_db(engine):
    """Set up test database tables"""
    print_test_header("Database Setup")
    
    try:
        # Create all tables
        Base.metadata.create_all(engine)
        print_test_result(True, "Created database tables successfully")
        
        # Create a session
        SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
        session = SessionLocal()
        
        # Clean up test user if exists
        existing_user = session.query(User).filter(User.email == TEST_USER_EMAIL).first()
        if existing_user:
            session.delete(existing_user)
            session.commit()
            print_test_result(True, f"Removed existing test user: {TEST_USER_EMAIL}")
        
        session.close()
        return SessionLocal
    except Exception as e:
        print_test_result(False, f"Failed to set up test database: {e}")
        return None

def test_password_hashing():
    """Test password hashing and verification"""
    print_test_header("Password Hashing")
    
    try:
        # Test password hashing
        hashed_password = get_password_hash(TEST_USER_PASSWORD)
        print(f"Original password: {TEST_USER_PASSWORD}")
        print(f"Hashed password: {hashed_password}")
        
        # Test password verification
        is_valid = verify_password(TEST_USER_PASSWORD, hashed_password)
        print_test_result(is_valid, "Password verification works correctly")
        
        # Test invalid password
        is_invalid = not verify_password("wrong_password", hashed_password)
        print_test_result(is_invalid, "Invalid password correctly rejected")
        
        return hashed_password
    except Exception as e:
        print_test_result(False, f"Password hashing test failed: {e}")
        return None

def test_user_creation(SessionLocal, hashed_password):
    """Test user creation in the database"""
    print_test_header("User Creation")
    
    try:
        session = SessionLocal()
        
        # Create test user
        new_user = User(
            email=TEST_USER_EMAIL,
            pw_hash=hashed_password,
            colorblind_type=TEST_USER_COLORBLIND_TYPE,
            font_size=TEST_USER_FONT_SIZE,
            transportation_mode=TEST_USER_TRANSPORTATION_MODE
        )
        
        session.add(new_user)
        session.commit()
        session.refresh(new_user)
        
        print_test_result(True, f"Created user with ID: {new_user.user_id}")
        print(f"User details: {new_user.email}, {new_user.colorblind_type}, {new_user.font_size}, {new_user.transportation_mode}")
        
        session.close()
        return new_user.user_id
    except Exception as e:
        print_test_result(False, f"User creation failed: {e}")
        return None

def test_user_retrieval(SessionLocal, user_id):
    """Test user retrieval from the database"""
    print_test_header("User Retrieval")
    
    try:
        session = SessionLocal()
        
        # Retrieve user by ID
        user = session.query(User).filter(User.user_id == user_id).first()
        user_exists = user is not None
        print_test_result(user_exists, f"Retrieved user by ID: {user_id}")
        
        if user_exists:
            print(f"User details: {user.email}, {user.colorblind_type}, {user.font_size}, {user.transportation_mode}")
        
        # Retrieve user by email
        user = session.query(User).filter(User.email == TEST_USER_EMAIL).first()
        user_exists = user is not None
        print_test_result(user_exists, f"Retrieved user by email: {TEST_USER_EMAIL}")
        
        session.close()
        return user if user_exists else None
    except Exception as e:
        print_test_result(False, f"User retrieval failed: {e}")
        return None

def test_user_authentication(SessionLocal):
    """Test user authentication"""
    print_test_header("User Authentication")
    
    try:
        session = SessionLocal()
        
        # Test successful authentication
        user = authenticate_user(session, TEST_USER_EMAIL, TEST_USER_PASSWORD)
        auth_success = user is not False
        print_test_result(auth_success, "Authentication successful with correct credentials")
        
        # Test failed authentication with wrong password
        user_wrong_pass = authenticate_user(session, TEST_USER_EMAIL, "wrong_password")
        auth_fail_pass = user_wrong_pass is False
        print_test_result(auth_fail_pass, "Authentication failed with wrong password")
        
        # Test failed authentication with non-existent user
        user_wrong_email = authenticate_user(session, "nonexistent@example.com", TEST_USER_PASSWORD)
        auth_fail_email = user_wrong_email is False
        print_test_result(auth_fail_email, "Authentication failed with non-existent email")
        
        session.close()
        return auth_success and auth_fail_pass and auth_fail_email
    except Exception as e:
        print_test_result(False, f"Authentication test failed: {e}")
        return False

def test_token_creation_and_expiry():
    """Test JWT token creation and expiry"""
    print_test_header("JWT Token Creation and Expiry")
    
    try:
        # Create token with short expiry for testing
        data = {"sub": TEST_USER_EMAIL}
        
        # Test token with 5 seconds expiry
        short_expires = timedelta(seconds=5)
        short_token = create_access_token(data, short_expires)
        print(f"Token with short expiry: {short_token}")
        print_test_result(True, "Short expiry token created successfully")
        
        # Test token with default expiry
        standard_token = create_access_token(data)
        print(f"Token with default expiry: {standard_token}")
        print_test_result(True, "Standard token created successfully")
        
        # Wait for short token to expire
        print("Waiting 6 seconds for token to expire...")
        import time
        time.sleep(6)
        
        # Validate token expiry by attempting to decode
        try:
            from jose import jwt
            # Import the SECRET_KEY and ALGORITHM from main
            from main import SECRET_KEY, ALGORITHM
            jwt.decode(short_token, SECRET_KEY, algorithms=[ALGORITHM])
            print_test_result(False, "Token should have expired but didn't")
        except Exception as e:
            print_test_result(True, f"Token expired as expected: {str(e)}")
        
        return True
    except Exception as e:
        print_test_result(False, f"Token creation test failed: {e}")
        return False

def test_user_update(SessionLocal, user_id):
    """Test user update in the database"""
    print_test_header("User Update")
    
    try:
        session = SessionLocal()
        
        # Retrieve user
        user = session.query(User).filter(User.user_id == user_id).first()
        if not user:
            print_test_result(False, f"User with ID {user_id} not found")
            return False
        
        # Update user preferences
        original_colorblind = user.colorblind_type
        original_font_size = user.font_size
        
        user.colorblind_type = "protanopia"
        user.font_size = 20
        
        session.commit()
        session.refresh(user)
        
        # Verify update
        update_success = (
            user.colorblind_type == "protanopia" and 
            user.font_size == 20
        )
        
        print_test_result(update_success, f"User preferences updated from {original_colorblind}/{original_font_size} to {user.colorblind_type}/{user.font_size}")
        
        session.close()
        return update_success
    except Exception as e:
        print_test_result(False, f"User update failed: {e}")
        return False

def test_user_deletion(SessionLocal, user_id):
    """Test user deletion from the database"""
    print_test_header("User Deletion")
    
    try:
        session = SessionLocal()
        
        # Retrieve user
        user = session.query(User).filter(User.user_id == user_id).first()
        if not user:
            print_test_result(False, f"User with ID {user_id} not found")
            return False
        
        # Delete user
        session.delete(user)
        session.commit()
        
        # Verify deletion
        deleted_user = session.query(User).filter(User.user_id == user_id).first()
        deletion_success = deleted_user is None
        
        print_test_result(deletion_success, f"User with ID {user_id} deleted successfully")
        
        session.close()
        return deletion_success
    except Exception as e:
        print_test_result(False, f"User deletion failed: {e}")
        return False

def run_all_tests():
    """Run all database tests"""
    print("\n" + "*" * 80)
    print(f"STARTING DATABASE TESTS AT {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")
    print("*" * 80)
    
    # Test database connection
    engine = test_db_connection()
    if not engine:
        print("\nCannot proceed with tests: Database connection failed")
        return
    
    # Set up test database
    SessionLocal = setup_test_db(engine)
    if not SessionLocal:
        print("\nCannot proceed with tests: Database setup failed")
        return
    
    # Test password hashing
    hashed_password = test_password_hashing()
    if not hashed_password:
        print("\nCannot proceed with tests: Password hashing failed")
        return
    
    # Test user CRUD operations
    user_id = test_user_creation(SessionLocal, hashed_password)
    if not user_id:
        print("\nCannot proceed with tests: User creation failed")
        return
    
    user = test_user_retrieval(SessionLocal, user_id)
    if not user:
        print("\nCannot proceed with tests: User retrieval failed")
        return
    
    # Test authentication
    auth_success = test_user_authentication(SessionLocal)
    
    # Test token creation
    token_success = test_token_creation_and_expiry()
    
    # Test user update
    update_success = test_user_update(SessionLocal, user_id)
    
    # Test user deletion
    deletion_success = test_user_deletion(SessionLocal, user_id)
    
    # Overall test summary
    print("\n" + "*" * 80)
    print("DATABASE TEST SUMMARY")
    print("*" * 80)
    
    all_tests_passed = all([
        auth_success, token_success, update_success, deletion_success
    ])
    
    if all_tests_passed:
        print("✅ All tests PASSED")
    else:
        print("❌ Some tests FAILED")
    
    print("*" * 80)

if __name__ == "__main__":
    run_all_tests()