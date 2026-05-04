let audioContext;
let analyser;
let microphone;
let dataArray;
let isBlowing = false;
let currentBlowProgress = 0;

const startBtn = document.getElementById('startBtn');
const statusText = document.getElementById('status');
const flames = document.querySelector('.flames');
const messageBox = document.getElementById('birthdayMessage');
const cakeWrapper = document.getElementById('cake-wrapper');
const controls = document.getElementById('controls');
const title = document.getElementById('title');
const progressBar = document.getElementById('progress-bar');
const progressContainer = document.getElementById('progress-container');

startBtn.addEventListener('click', async () => {
    try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        audioContext = new (window.AudioContext || window.webkitAudioContext)();
        analyser = audioContext.createAnalyser();
        microphone = audioContext.createMediaStreamSource(stream);

        analyser.smoothingTimeConstant = 0.8;
        analyser.fftSize = 256;

        microphone.connect(analyser);
        dataArray = new Uint8Array(analyser.frequencyBinCount);

        startBtn.style.display = 'none';
        progressContainer.style.display = 'block';
        statusText.style.color = "#EFC76E";
        statusText.innerText = "Üfleyerek mumu söndürebilirsin";

        detectBlowing();
    } catch (err) {
        statusText.style.color = "#FF6B6B";
        statusText.innerText = "Hata: Mikrofon erişimi gereklidir.";
        console.error("Mikrofon hatası:", err);
    }
});

function detectBlowing() {
    if (isBlowing) return;

    analyser.getByteFrequencyData(dataArray);

    // Check volume and frequency characteristics for blowing sound
    let sum = 0;
    for (let i = 0; i < dataArray.length; i++) {
        sum += dataArray[i];
    }
    let averageVolume = sum / dataArray.length;

    // Adjust threshold - a bit higher for a balanced experience
    // Average speaking is about 15-30. Strong blowing on mic is 50+.
    if (averageVolume > 40) {
        // Filling up takes a bit more effort now
        currentBlowProgress += 2.0;

        // Dynamic flair: Shrink the flames rapidly while heavily blowing
        flames.style.transform = `scale(${1 - (averageVolume / 250)}) rotate(${(Math.random() - 0.5) * 8}deg)`;
    } else {
        // Decay progress moderately if they stop mid-breath
        currentBlowProgress -= 1.5;
        flames.style.transform = `scale(1) rotate(0deg)`;
    }

    // Clamp values
    currentBlowProgress = Math.max(0, Math.min(100, currentBlowProgress));

    // Update progress bar UI fluidly
    progressBar.style.width = currentBlowProgress + "%";

    // Once full, completely blow them out
    if (currentBlowProgress >= 100) {
        isBlowing = true;
        flames.style.transform = "scale(0.5)";
        extinguishFlames();
        return;
    }

    requestAnimationFrame(detectBlowing);
}

function extinguishFlames() {
    // 1. Extinguish flames smoothly
    flames.style.transition = "opacity 0.6s ease-out, transform 0.6s ease-out";
    flames.style.opacity = "0";

    // 2. Hide instructions
    controls.style.transition = "opacity 0.5s ease-out";
    controls.style.opacity = "0";
    title.style.transition = "opacity 0.5s ease-out";
    title.style.opacity = "0";

    // 3. Smooth dramatic transition for cake and card
    setTimeout(() => {
        // Blur the cake and shift it backwards (creating depth-of-field)
        cakeWrapper.style.transform = "scale(0.85) translateY(40px)";
        cakeWrapper.style.opacity = "0.3";
        cakeWrapper.style.filter = "blur(2px)";

        // Show the beautiful shiny gold message
        messageBox.classList.add("show");
    }, 1000);
}
