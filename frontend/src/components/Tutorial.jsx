const Tutorial = ({ step }) => {
  const messages = [ // tutorial messages
    "Select a metro station to see details",
    "Click on the heart if you want to add it to your favorites destinations",
    "Click on the menu icon on the right",
    "Here you can see all the options you have, try clicking on the favorites option",
    "You can see all your favorite stations here while all the other dissapear. \n Now try clicking on the settings option",
    "As you can see, you can choose between the type of transport you want to\n use by activating or deactivating the metro and bus options, \nwhy don't you try it?",
    "Now click on the emergency contacts option",
    "Here you can see all your emergency contacts, you can call them by clicking on their contact",
    "Now you are ready tu use FreeMove, click on the 'Go back home' option to start using it!!",
  ];

  const positions = [ // defines the positions of the tutorial messages
    { top: "50px", left: "50%", transform: "translateX(-50%)" },  
    { top: "50px", left: "50%", transform: "translateX(-50%)" }, 
    { top: "20px", left: "90%", transform: "translateX(-50%)" }, 
    { top: "130px", left: "65%", transform: "translateX(-50%)" },
    { top: "50px", left: "50%", transform: "translateX(-50%)" }, 
    { top: "350px", left: "50%", transform: "translateX(-50%)" }, 
    { top: "320px", left: "68%", transform: "translateX(-50%)" }, 
    { top: "300px", left: "50%", transform: "translateX(-50%)" }, 
    { top: "300px", left: "50%", transform: "translateX(-50%)" }, 
  ];

  if (step === 0) return null;

  return (
    <div 
      style={{
        position: "absolute",
        backgroundColor: "white",
        padding: "10px",
        borderRadius: "5px",
        boxShadow: "0px 0px 10px rgba(0, 0, 0, 0.1)",
        zIndex: 9999,
        ...positions[step - 1], // Aplica la posición correspondiente
      }}
    >
      <p style={{ color: "black", whiteSpace: "pre-line" }}>{messages[step - 1]}</p>
    </div>
  );
};

export default Tutorial;
