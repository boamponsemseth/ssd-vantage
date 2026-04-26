import { createContext } from 'react';
import { VantageContextType } from '../types';
// This context is deprecated and has been replaced by StoryboardContext.
// This file is being kept to prevent potential build issues.
export const VantageContext = createContext<VantageContextType | undefined>(undefined);
