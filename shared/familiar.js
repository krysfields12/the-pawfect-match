// Breeds most US dog owners know, roughly from most to least familiar.
// Used only to break near-ties in rankings, so between two equally good fits
// the one people can actually find (and recognize) comes first.
const FAMILIAR = [
  'French Bulldog', 'Labrador Retriever', 'Golden Retriever', 'German Shepherd', 'Poodle', 'Dachshund',
  'Beagle', 'Rottweiler', 'Bulldog', 'German Shorthaired Pointer', 'Yorkshire Terrier',
  'Cavalier King Charles Spaniel', 'Pembroke Welsh Corgi', 'Doberman Pinscher', 'Australian Shepherd',
  'Boxer', 'Miniature Schnauzer', 'Cane Corso', 'Great Dane', 'Shih Tzu', 'Siberian Husky',
  'Bernese Mountain Dog', 'Pomeranian', 'Boston Terrier', 'Havanese', 'Goldendoodle', 'Labradoodle',
  'American Pit Bull Terrier', 'English Springer Spaniel', 'Cocker Spaniel', 'American Cocker Spaniel',
  'Shetland Sheepdog', 'Brittany', 'Border Collie', 'Belgian Malinois', 'Vizsla', 'Miniature American Shepherd',
  'Basset Hound', 'Chihuahua', 'Maltese', 'Pug', 'Weimaraner', 'Rough Collie', 'Newfoundland',
  'Rhodesian Ridgeback', 'Shiba Inu', 'West Highland White Terrier', 'Bichon Frisé', 'Bloodhound', 'Papillon',
  'Akita', 'Saint Bernard', 'Bullmastiff', 'English Cocker Spaniel', 'English Mastiff', 'Whippet',
  'Italian Greyhound', 'Greyhound', 'Lhasa Apso', 'Soft Coated Wheaten Terrier', 'Samoyed', 'Alaskan Malamute',
  'Pyrenean Mountain Dog', 'Jack Russell Terrier', 'Cardigan Welsh Corgi', 'Chinese Shar-Pei',
  'Australian Cattle Dog', 'Portuguese Water Dog', 'Miniature Pinscher', 'Scottish Terrier', 'Bull Terrier',
  'Cavapoo', 'Cockapoo', 'Maltipoo', 'Bernedoodle', 'Puggle',
];

const norm = (s = '') =>
  s.toLowerCase().normalize('NFD').replace(/\(.*?\)/g, '').replace(/[^a-z]/g, '');

const RANK = new Map(FAMILIAR.map((name, i) => [norm(name), i]));

// 0–4 points added to the sort key (never to the score people see).
export const familiarityBonus = (name) => {
  const rank = RANK.get(norm(name));
  if (rank === undefined) return 0;
  if (rank < 15) return 4;
  if (rank < 40) return 3;
  if (rank < 60) return 2;
  return 1;
};
