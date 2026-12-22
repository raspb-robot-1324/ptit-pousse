import { Anybody, Instrument_Sans } from 'next/font/google';

const anybody = Anybody({ subsets: ['latin'], axes: ['wdth'], display: 'swap', variable: '--font-anybody' });
const instrument = Instrument_Sans({ subsets: ['latin'], display: 'swap', variable: '--font-instrument' });

export const orderFonts = `${anybody.variable} ${instrument.variable}`;
