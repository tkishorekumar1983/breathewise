import { createContext, useContext, useState, type ReactNode } from 'react';
import type { Activity, Sensitivity } from '@/lib/air-quality';
type AirContextValue={city:string;setCity:(city:string)=>void;activity:Activity;setActivity:(activity:Activity)=>void;sensitivity:Sensitivity;setSensitivity:(sensitivity:Sensitivity)=>void};
const AirContext=createContext<AirContextValue|null>(null);
export function AirContextProvider({children}:{children:ReactNode}) {
 const [city,setCity]=useState('Bengaluru');const [activity,setActivity]=useState<Activity>('Outdoor exercise');const [sensitivity,setSensitivity]=useState<Sensitivity>('No particular concerns');
 return <AirContext.Provider value={{city,setCity,activity,setActivity,sensitivity,setSensitivity}}>{children}</AirContext.Provider>;
}
export function useAirContext(){const context=useContext(AirContext);if(!context)throw new Error('Air context is missing');return context;}