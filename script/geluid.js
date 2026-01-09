const URL = "https://teachablemachine.withgoogle.com/models/2izAIV7kI/";

async function createModel() {
  const checkpointURL = URL + "model.json";
  const metadataURL = URL + "metadata.json";

  const recognizer = speechCommands.create(
    "BROWSER_FFT",
    undefined,
    checkpointURL,
    metadataURL
  );

  await recognizer.ensureModelLoaded();
  return recognizer;
}

const init = async () => {
  const COOLDOWN = 1000;
  const SOUND_PROBABILITY = 0.7;

  const recognizer = await createModel();

  const emotions = {
    afkeer: document.getElementById("afkeer"),
    bang: document.getElementById("bang"),
    blij: document.getElementById("blij"),
    boos: document.getElementById("boos"),
    verdrietig: document.getElementById("verdrietig")
  };

   const backgrounds = {
    afkeer: "#b6e287",
    bang: "#d9b0e0",
    blij: "#fcf7a5",
    boos: "#f06b4f",
    verdrietig: "#a1e1fc"
};


  const lastTriggered = {};

  recognizer.listen(
    (result) => {
      const scores = result.scores;
      const labels = recognizer.wordLabels();

      Object.entries(emotions).forEach(([label, element]) => {
        const index = labels.indexOf(label);
        if (!lastTriggered[label]) lastTriggered[label] = 0;
        const now = Date.now();

        if (index !== -1 && scores[index] > SOUND_PROBABILITY && now - lastTriggered[label] > COOLDOWN) {
          lastTriggered[label] = now;

          Object.values(emotions).forEach(el => {
            el.style.transform = "translate(-50%, -50%) scale(0)";
            el.style.opacity = "0";
          });

          element.style.transform = "translate(-50%, -50%) scale(1.5)";
          element.style.opacity = "1";

          document.body.style.background = backgrounds[label];
        }
      });
    },
    {
      includeSpectrogram: false,
      probabilityThreshold: 0.75,
      invokeCallbackOnNoiseAndUnknown: true,
      overlapFactor: 0.5
    }
  );
};

init();