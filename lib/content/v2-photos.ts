/** Written by scripts/pack-v2-photos.py: width and height of each file in public/photos. */
export const photos = {
  'bedside': [2000, 1250],
  'cut-core-shadow': [1418, 1601],
  'cut-core': [1117, 1525],
  'cut-cores': [1553, 1102],
  'cut-duo': [1544, 1490],
  'cut-lush': [1192, 1558],
  'cut-open': [888, 1593],
  'cut-screen-shadow': [1377, 1685],
  'cut-screen': [1112, 1601],
  'cut-top': [1363, 1524],
  'cut-trio': [2069, 1469],
  'desk': [2000, 1250],
  'family': [2000, 1250],
  'kitchen': [2000, 1250],
  'rim': [2000, 1250],
  'shelf': [2000, 1250],
  'sill': [2000, 1250],
} as const;
export type PhotoName = keyof typeof photos;
