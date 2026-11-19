'use client';

import dynamic from 'next/dynamic';

/** The shared canvas is client-only and loads after first paint. */
const Stage = dynamic(() => import('@/components/three/StageCanvas'), { ssr: false });

export default Stage;
