// Breeds that struggle in heat or cold. The Dog API has no climate data, so
// these are hand-picked from well-known breed characteristics.

// Flat-faced (brachycephalic) breeds overheat easily and can have trouble breathing in heat.
const FLAT_FACED = [
  'French Bulldog', 'Bulldog', 'Pug', 'Boston Terrier', 'Shih Tzu', 'Pekingese', 'Boxer',
  'Cavalier King Charles Spaniel', 'Japanese Chin', 'Griffon Bruxellois', 'Lhasa Apso', 'Dogue de Bordeaux',
  'Bullmastiff', 'Chinese Shar-Pei', 'Affenpinscher', 'Chow Chow', 'Neapolitan Mastiff', 'English Mastiff',
  'Olde English Bulldogge', 'American Bully',
];

// Thick double coats built for snow.
const HEAVY_COATS = [
  'Siberian Husky', 'Alaskan Malamute', 'Samoyed', 'Newfoundland', 'Bernese Mountain Dog', 'Saint Bernard',
  'Pyrenean Mountain Dog', 'Akita', 'Keeshond', 'Tibetan Mastiff', 'Leonberger', 'Norwegian Elkhound',
  'Alaskan Husky', 'Caucasian Shepherd Dog', 'Old English Sheepdog', 'Komondor', 'Kuvasz',
  'Greater Swiss Mountain Dog', 'Central Asian Shepherd Dog', 'Pomsky', 'Eurasier', 'Finnish Lapphund',
  'Swedish Lapphund', 'Chinook', 'Greenland Dog', 'Canadian Eskimo Dog', 'American Eskimo Dog',
];

// Tiny, thin-coated or hairless breeds that get cold quickly.
const FEEL_THE_COLD = [
  'Chihuahua', 'Italian Greyhound', 'Whippet', 'Greyhound', 'Chinese Crested', 'American Hairless Terrier',
  'Xoloitzcuintli', 'Peruvian Inca Orchid', 'Miniature Pinscher', 'Toy Fox Terrier', 'Basenji', 'Pharaoh Hound',
  'Ibizan Hound', 'Azawakh', 'Saluki', 'Sloughi', 'Dachshund', 'Chiweenie', 'Toy Manchester Terrier',
  'Manchester Terrier', 'Yorkshire Terrier', 'Maltese', 'Papillon',
];

const norm = (s = '') => s.toLowerCase().normalize('NFD').replace(/\(.*?\)/g, '').replace(/[^a-z]/g, '');
const set = (list) => new Set(list.map(norm));
const FLAT = set(FLAT_FACED);
const HEAVY = set(HEAVY_COATS);
const COLD = set(FEEL_THE_COLD);

export const climateTraits = (name) => {
  const key = norm(name);
  return {
    flatFaced: FLAT.has(key),
    heavyCoat: HEAVY.has(key),
    feelsCold: COLD.has(key),
  };
};
