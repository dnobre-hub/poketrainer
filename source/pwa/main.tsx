import React from 'react';
import {createRoot} from 'react-dom/client';
import PokeTrainer from '../app/poketrainer';
import '../app/globals.css';
createRoot(document.getElementById('root')!).render(<PokeTrainer/>);
