const Tutorial = ({ step, onNext }) => {
  const messages = [ // tutorial messages
    "Select a metro station to see details",
    "Click on the heart if you want to add it to your favorites destinations",
    "Click on the menu icon on the right",
    "Here you can see all the options you have, try clicking on the favorites option",
    "You can see all your favorite stations here while all the other dissapear. \n Now try clicking on the profile option",
    "As you can see, here you can adjust how the app looks and feels.",
    "You can increase or decrease the text size and change the color theme for better accessibility.\n Let's try the settings option",
    "As you can see, you can choose between the type of transport you want to\n use by activating or deactivating the metro and bus options, \nbus options are not available yet.",
    "Now click on the emergency contacts option",
    "Here you can see all your emergency contacts, you can call them by clicking on their contact",
    "Now you are ready tu use FreeMove, click on the 'Go back home' option to start using it!!",
  ];

  const positions = [ // defines the positions of the tutorial messages
    { top: "150px", left: "50%", transform: "translateX(-50%)" },  
    { top: "150px", left: "50%", transform: "translateX(-50%)" }, 
    { top: "20px", left: "90%", transform: "translateX(-50%)" }, 
    { top: "130px", left: "60%", transform: "translateX(-50%)" },
    { top: "150px", left: "50%", transform: "translateX(-50%)" },
    { top: "300px", left: "50%", transform: "translateX(-50%)" },
    { top: "300px", left: "50%", transform: "translateX(-50%)" },
    { top: "150px", left: "50%", transform: "translateX(-50%)" }, 
    { top: "120px", left: "50%", transform: "translateX(-50%)" }, 
    { top: "300px", left: "50%", transform: "translateX(-50%)" }, 
    { top: "300px", left: "50%", transform: "translateX(-50%)" }, 
  ];

  if (step === 0) return null;

  return (
      <div
        style={{
        position: "absolute",
        zIndex: 9999,
        pointerEvents: "auto",
        top: positions[step - 1].top,
        left: positions[step - 1].left,
        transform: positions[step - 1].transform,
        opacity: 1,
        }}
      >
      <div
        style={{
          backgroundColor: "white",
          padding: "10px",
          borderRadius: "5px",
          boxShadow: "0px 0px 10px rgba(0, 0, 0, 0.1)",
          pointerEvents: "auto",
        }}
      >
        <p style={{ color: "black", whiteSpace: "pre-line" }}>{messages[step - 1]}</p>
        <button
          onClick={onNext}
          style={{
            marginTop: "10px",
            padding: "6px 12px",
            backgroundColor: "#000",
            color: "white",
            border: "none",
            borderRadius: "4px",
            cursor: "pointer"
          }}
        >
          Okay
        </button>
      </div>
    </div>
  );
};

export default Tutorial;