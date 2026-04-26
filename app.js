const buttons = document.querySelectorAll('.sound-btn');
let currentAudio = null;
let currentButton = null;

buttons.forEach(button => {
    button.addEventListener('click', () => {
        const soundSrc = button.dataset.sound;

        if (currentAudio) {
            currentAudio.pause();
            currentAudio.currentTime = 0;
            currentButton?.classList.remove('playing');
        }

        const audio = new Audio(soundSrc);
        currentAudio = audio;
        currentButton = button;

        button.classList.add('playing');

        audio.addEventListener('ended', () => {
            button.classList.remove('playing');
            if (currentAudio === audio) {
                currentAudio = null;
                currentButton = null;
            }
        });

        audio.play().catch(err => {
            button.classList.remove('playing');
            console.warn(`Kon "${button.dataset.label}" niet afspelen:`, err.message);
            alert(`Audio-bestand nog niet aanwezig:\n${soundSrc}\n\nPlaats het mp3-bestand in de audio/ map.`);
        });
    });
});
