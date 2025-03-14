const Tutorial = ({ step }) => {
  const messages = [
    "Select a metro station to see details",
    "Click on the heart if you want to add it to your favorites destinations",
    "Click on the menu icon on the right",
  ];

  const positions = [
    { top: "50px", left: "50%", transform: "translateX(-50%)" },  // Posición del primer cuadro
    { top: "50px", left: "50%", transform: "translateX(-50%)" }, 
    { top: "20px", left: "90%", transform: "translateX(-50%)" },  // Posición del segundo cuadro (MODIFICA AQUÍ)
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
      <p style={{ color: "black" }}>{messages[step - 1]}</p>
    </div>
  );
};

export default Tutorial;
