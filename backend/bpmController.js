const SEASON_MUSIC_CONFIG = {
    default: {
        musicSrc: "assets/audio/bgm.mp3",
        bpm: 136
    },
    newyear: {
        musicSrc: "assets/audio/bgmNY.mp3",
        bpm: 103
    },
    halloween: {
        musicSrc: "assets/audio/bgmH.mp3",
        bpm: 103
    },
    summer: {
        musicSrc: "assets/audio/bgmS.mp3",
        bpm: 103
    }
};

function getMusicConfig(season = "default") {
    const config = SEASON_MUSIC_CONFIG[season] || SEASON_MUSIC_CONFIG.default;
    // 1 vuruşun (beat) saniye cinsinden süresi: 60 / BPM
    const beatDuration = Number((60 / config.bpm).toFixed(4));

    return {
        season,
        musicSrc: config.musicSrc,
        bpm: config.bpm,
        beatDuration
    };
}

module.exports = { getMusicConfig, SEASON_MUSIC_CONFIG };
