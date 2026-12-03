import { createContext, useContext, useState } from 'react';

const SpatialContext = createContext(null);

export function SpatialProvider({ children }) {
    const [spatialJobs, setSpatialJobs] = useState([]);
    const [hoveredJobId, setHoveredJobId] = useState(null);
    const [focusedJobId, setFocusedJobId] = useState(null);
    const [onSatelliteSelect, setOnSatelliteSelect] = useState(null);

    return (
        <SpatialContext.Provider
            value={{
                spatialJobs,
                setSpatialJobs,
                hoveredJobId,
                setHoveredJobId,
                focusedJobId,
                setFocusedJobId,
                onSatelliteSelect,
                setOnSatelliteSelect,
                motionMode: 'calm',
            }}
        >
            {children}
        </SpatialContext.Provider>
    );
}

export function useSpatial() {
    const ctx = useContext(SpatialContext);
    if (!ctx) {
        throw new Error('useSpatial must be used within a SpatialProvider');
    }
    return ctx;
}
