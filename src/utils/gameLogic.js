export function processStage(surah, startVerseIndex, endVerseIndex, level) {
  let allMissingWords = [];
  let versesFragments = [];

  const stageVerses = surah.verses.slice(startVerseIndex, endVerseIndex);

  stageVerses.forEach((verseString, idx) => {
    const verseIndex = startVerseIndex + idx;
    const words = verseString.split(' ');
    const totalWords = words.length;
    
    if (totalWords === 0) {
      versesFragments.push({ verseIndex, fragments: [] });
      return;
    }

    const indices = words.map((_, i) => i);
    
    // Hint logic: scales to 100% missing (0% hint) at high levels
    const missingPercentage = Math.min(1.0, 0.1 + (level * 0.15));
    let numMissing = Math.floor(totalWords * missingPercentage);
    
    if (missingPercentage < 1.0 && totalWords > 1) {
      numMissing = Math.min(numMissing, totalWords - 1);
      numMissing = Math.max(1, numMissing); 
    }

    // Shuffle indices to pick which words are missing
    const shuffledIndices = [...indices].sort(() => 0.5 - Math.random());
    const missingIndices = new Set(shuffledIndices.slice(0, numMissing));

    const fragments = [];
    let currentFragment = null;

    words.forEach((word, index) => {
      const isHidden = missingIndices.has(index);

      if (currentFragment === null) {
        currentFragment = {
          id: `verse-${verseIndex}-frag-${index}`,
          text: word,
          isHidden: isHidden,
          droppedWord: null
        };
      } else {
        if (currentFragment.isHidden === isHidden) {
          if (!isHidden) {
            currentFragment.text += ' ' + word;
          } else {
            if (Math.random() < 0.3) {
              fragments.push(currentFragment);
              allMissingWords.push({
                id: `bank-${currentFragment.id}`,
                text: currentFragment.text,
                originalId: currentFragment.id
              });
              currentFragment = {
                id: `verse-${verseIndex}-frag-${index}`,
                text: word,
                isHidden: isHidden,
                droppedWord: null
              };
            } else {
              currentFragment.text += ' ' + word;
            }
          }
        } else {
          fragments.push(currentFragment);
          if (currentFragment.isHidden) {
            allMissingWords.push({
              id: `bank-${currentFragment.id}`,
              text: currentFragment.text,
              originalId: currentFragment.id
            });
          }
          currentFragment = {
            id: `verse-${verseIndex}-frag-${index}`,
            text: word,
            isHidden: isHidden,
            droppedWord: null
          };
        }
      }
    });

    if (currentFragment) {
      fragments.push(currentFragment);
      if (currentFragment.isHidden) {
        allMissingWords.push({
          id: `bank-${currentFragment.id}`,
          text: currentFragment.text,
          originalId: currentFragment.id
        });
      }
    }

    versesFragments.push({ verseIndex, fragments });
  });

  const shuffledMissing = [...allMissingWords].sort(() => 0.5 - Math.random());

  return { versesFragments, missingBank: shuffledMissing };
}

export function getVersesPerStage(level) {
  // Dynamically adapt stage size based on level
  return Math.min(10, 2 + Math.floor((level - 1) / 2));
}

export function calculateNextLevelXP(currentLevel) {
  return currentLevel * 100;
}

export function toArabicNumeral(num) {
  const arabicNumbers = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
  return num.toString().split('').map(digit => arabicNumbers[parseInt(digit)]).join('');
}
