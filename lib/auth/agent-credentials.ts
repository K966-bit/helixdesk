function randomIndex(max: number) {
  if (!globalThis.crypto?.getRandomValues) {
    return Math.floor(Math.random() * max);
  }

  const values = new Uint32Array(1);
  globalThis.crypto.getRandomValues(values);
  return values[0] % max;
}

function pickRandomCharacter(characters: string) {
  return characters[randomIndex(characters.length)];
}

function shuffleCharacters(characters: string[]) {
  const output = [...characters];

  for (let index = output.length - 1; index > 0; index -= 1) {
    const nextIndex = randomIndex(index + 1);
    [output[index], output[nextIndex]] = [output[nextIndex], output[index]];
  }

  return output.join("");
}

export function generateAgentSystemId() {
  const digits = Array.from({ length: 4 }, () => pickRandomCharacter("0123456789")).join("");
  return `HD-AGT-${digits}`;
}

export function generateTemporaryPassword(length = 16) {
  const uppercase = "ABCDEFGHJKLMNPQRSTUVWXYZ";
  const lowercase = "abcdefghijkmnopqrstuvwxyz";
  const numbers = "23456789";
  const symbols = "!@#$%^&*";
  const allCharacters = `${uppercase}${lowercase}${numbers}${symbols}`;

  const characters = [
    pickRandomCharacter(uppercase),
    pickRandomCharacter(lowercase),
    pickRandomCharacter(numbers),
  ];

  while (characters.length < length) {
    characters.push(pickRandomCharacter(allCharacters));
  }

  return shuffleCharacters(characters);
}
