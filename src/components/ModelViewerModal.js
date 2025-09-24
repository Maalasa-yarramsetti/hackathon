import React from 'react';
import { FaTimes } from 'react-icons/fa';
import './ModelViewerModal.css';

const ModelViewerModal = ({ modelFile, onClose }) => {
    const modelPath = `/models/${modelFile}`;

    return (
        <div className="model-viewer-backdrop" onClick={onClose}>
            <button className="model-viewer-close" onClick={onClose}><FaTimes /></button>
            <div className="model-viewer-content" onClick={(e) => e.stopPropagation()}>
                <model-viewer
                    src={modelPath}
                    alt="A 3D model of the monastery"
                    ar
                    ar-modes="webxr scene-viewer quick-look"
                    environment-image="neutral"
                    camera-controls
                    auto-rotate
                    style={{ width: '100%', height: '100%' }}>
                </model-viewer>
            </div>
        </div>
    );
};

export default ModelViewerModal;