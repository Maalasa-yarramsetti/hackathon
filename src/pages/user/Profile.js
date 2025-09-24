import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { FaUserCircle, FaCoins, FaEdit, FaTimes, FaSave } from 'react-icons/fa';
// --- FIX: Use named imports with curly braces here ---
import { mockMonasteries } from './Explore';
import { allArchives } from './Archives';
import './Profile.css';

const Profile = () => {
    const { user, logout, updateUserState } = useAuth();
    const navigate = useNavigate();
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [editableProfile, setEditableProfile] = useState({
        username: '', email: '', number: ''
    });

    useEffect(() => {
        if (user) {
            setEditableProfile({
                username: user.username,
                email: user.email || '',
                number: user.number || ''
            });
        }
    }, [user]);

    const handleLogout = () => {
        logout();
        navigate('/auth');
    };

    const handleProfileChange = (e) => {
        setEditableProfile({ ...editableProfile, [e.target.name]: e.target.value });
    };

    const handleSaveProfile = () => {
        updateUserState({ ...user, ...editableProfile });
        setIsEditModalOpen(false);
    };

    const favoriteMonasteryDetails = user?.favorites?.monasteries.map(id => 
        mockMonasteries.find(m => m.id === id)
    ).filter(Boolean);

    const favoriteArchiveDetails = user?.favorites?.archives.map(id => 
        allArchives.find(a => a.id === id)
    ).filter(Boolean);

    if (!user) {
        return <div>Loading profile...</div>;
    }

    return (
        <>
            <div className="profile-page">
                <div className="profile-header">
                    <FaUserCircle size={100} className="profile-avatar"/>
                    <div className="profile-info">
                        <h2>{user.username}</h2>
                        <p>Email: {user.email || 'Not provided'}</p>
                        <p>Phone: {user.number || 'Not provided'}</p>
                        <button className="edit-profile-btn" onClick={() => setIsEditModalOpen(true)}>
                            <FaEdit /> Edit Profile
                        </button>
                    </div>
                </div>
                
                <div className="profile-section coins-section">
                    <h3><FaCoins /> My Coins</h3>
                    <p className="coin-balance">{user.coins}</p>
                </div>

                <div className="profile-section favorites-section">
                    <h3>My Favorites</h3>
                    <div className="favorites-lists">
                        <div>
                            <h4>Monasteries ({favoriteMonasteryDetails.length})</h4>
                            <ul>
                                {favoriteMonasteryDetails.map(m => <li key={m.id}>{m.name}</li>)}
                            </ul>
                        </div>
                        <div>
                            <h4>Archives ({favoriteArchiveDetails.length})</h4>
                            <ul>
                                {favoriteArchiveDetails.map(a => <li key={a.id}>{a.title}</li>)}
                            </ul>
                        </div>
                    </div>
                </div>
                
                <button onClick={handleLogout} className="logout-btn">Logout</button>
            </div>

            {isEditModalOpen && (
                <div className="profile-modal-overlay">
                    <div className="profile-modal">
                        <div className="modal-header">
                            <h2>Edit Profile</h2>
                            <button onClick={() => setIsEditModalOpen(false)} className="close-btn"><FaTimes /></button>
                        </div>
                        <div className="form-group">
                            <label>Username</label>
                            <input type="text" name="username" value={editableProfile.username} onChange={handleProfileChange} />
                        </div>
                        <div className="form-group">
                            <label>Email</label>
                            <input type="email" name="email" value={editableProfile.email} onChange={handleProfileChange} />
                        </div>
                        <div className="form-group">
                            <label>Phone Number</label>
                            <input type="text" name="number" value={editableProfile.number} onChange={handleProfileChange} />
                        </div>
                        <div className="modal-actions">
                            <button onClick={handleSaveProfile} className="save-btn"><FaSave /> Save Changes</button>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
};

export default Profile;