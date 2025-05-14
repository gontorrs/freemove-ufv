// Import necessary libraries and components
import React, { useState, useEffect } from "react";
import EmergencyContactCard from "./EmergencyContactCard";
import Tutorial from "../components/Tutorial";

const EmergencyContacts = ({ tutorialStep, onTutorialNext }) => {
  const [contacts, setContacts] = useState([]);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newContact, setNewContact] = useState({
    name: "",
    relation: "",
    phone: ""
  });

  // Load contacts from localStorage on component mount
  useEffect(() => {
    const savedContacts = localStorage.getItem('emergencyContacts');
    if (savedContacts) {
      setContacts(JSON.parse(savedContacts));
    }
  }, []);

  // Save contacts to localStorage whenever they change
  useEffect(() => {
    localStorage.setItem('emergencyContacts', JSON.stringify(contacts));
  }, [contacts]);

  const handleAddContact = (e) => {
    e.preventDefault();
    if (contacts.length >= 3) {
      alert("Maximum of 3 emergency contacts allowed");
      return;
    }

    const newId = Date.now(); // Use timestamp as a simple unique ID
    const addedContact = { ...newContact, id: newId };
    setContacts([...contacts, addedContact]);
    setNewContact({ name: "", relation: "", phone: "" });
    setShowAddForm(false);
  };

  const handleRemoveContact = (contactId) => {
    setContacts(contacts.filter(contact => contact.id !== contactId));
  };

  return (
    <div className="emergency-container">
      <h2 className="emergency-title">🚨 Emergency Contacts</h2>
      
      <div className="emergency-card-container">
        {contacts.map((contact) => (
          <EmergencyContactCard 
            key={contact.id} 
            contact={contact} 
            onRemove={() => handleRemoveContact(contact.id)} 
          />
        ))}
        
        {contacts.length < 3 && !showAddForm && (
          <button 
            onClick={() => setShowAddForm(true)}
            style={{
              padding: "1rem",
              margin: "1rem",
              borderRadius: "8px",
              border: "2px dashed var(--accent-color)",
              backgroundColor: "var(--card-bg)",
              color: "var(--text-color)",
              cursor: "pointer",
              width: "calc(100% - 2rem)",
              maxWidth: "300px"
            }}
          >
            + Add Emergency Contact
          </button>
        )}
      </div>

      {showAddForm && (
        <div style={{
          padding: "1rem",
          margin: "1rem",
          borderRadius: "8px",
          border: "2px solid var(--accent-color)",
          backgroundColor: "var(--card-bg)",
          maxWidth: "300px"
        }}>
          <h3 style={{ color: "var(--text-color)", marginBottom: "1rem" }}>Add New Contact</h3>
          <form onSubmit={handleAddContact}>
            <input
              type="text"
              placeholder="Name"
              value={newContact.name}
              onChange={(e) => setNewContact({...newContact, name: e.target.value})}
              required
              style={{
                width: "100%",
                padding: "0.5rem",
                marginBottom: "0.5rem",
                borderRadius: "4px",
                border: "1px solid var(--accent-color)",
                backgroundColor: "var(--input-bg)",
                color: "var(--text-color)"
              }}
            />
            <input
              type="text"
              placeholder="Relation"
              value={newContact.relation}
              onChange={(e) => setNewContact({...newContact, relation: e.target.value})}
              required
              style={{
                width: "100%",
                padding: "0.5rem",
                marginBottom: "0.5rem",
                borderRadius: "4px",
                border: "1px solid var(--accent-color)",
                backgroundColor: "var(--input-bg)",
                color: "var(--text-color)"
              }}
            />
            <input
              type="tel"
              placeholder="Phone Number"
              value={newContact.phone}
              onChange={(e) => setNewContact({...newContact, phone: e.target.value})}
              required
              style={{
                width: "100%",
                padding: "0.5rem",
                marginBottom: "1rem",
                borderRadius: "4px",
                border: "1px solid var(--accent-color)",
                backgroundColor: "var(--input-bg)",
                color: "var(--text-color)"
              }}
            />
            <div style={{ display: "flex", gap: "0.5rem" }}>
              <button
                type="submit"
                style={{
                  padding: "0.5rem 1rem",
                  borderRadius: "4px",
                  border: "none",
                  backgroundColor: "var(--button-bg)",
                  color: "var(--button-text)",
                  cursor: "pointer",
                  flex: 1
                }}
              >
                Save
              </button>
              <button
                type="button"
                onClick={() => setShowAddForm(false)}
                style={{
                  padding: "0.5rem 1rem",
                  borderRadius: "4px",
                  border: "1px solid var(--accent-color)",
                  backgroundColor: "var(--card-bg)",
                  color: "var(--text-color)",
                  cursor: "pointer",
                  flex: 1
                }}
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

export default EmergencyContacts;