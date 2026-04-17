// import React, { createContext, useState, useEffect, useCallback } from 'react';
// import axios from 'axios';
// import { useNavigate } from 'react-router-dom';

// const AuthContext = createContext();

// export const AuthProvider = ({ children }) => {
//     const [user, setUser] = useState(null);
//     const [token, setToken] = useState(localStorage.getItem('token') || null);

//     // Profile data fetched from DB (replaces localStorage)
//     const [resumeText, setResumeText] = useState('');
//     const [campaigns, setCampaigns] = useState([]);
//     const [proposals, setProposals] = useState([]);
//     const [profileLoading, setProfileLoading] = useState(false);

//     const navigate = useNavigate();
//     const API_URL = 'http://localhost:5000/api';

//     // Fetch full profile from backend (resume + campaigns + proposals)
//     const fetchProfile = useCallback(async (userId) => {
//         if (!userId) return;
//         setProfileLoading(true);
//         try {
//             const res = await axios.get(`${API_URL}/auth/profile`, {
//                 params: { userId }
//             });
//             const { user: profileUser, campaigns: userCampaigns, proposals: userProposals } = res.data;
//             // Merge resume_text into user state
//             setUser(prev => ({ ...prev, ...profileUser }));
//             setResumeText(profileUser.resume_text || '');
//             setCampaigns(userCampaigns || []);
//             setProposals(userProposals || []);
//         } catch (err) {
//             console.error("Profile fetch error:", err.message);
//         } finally {
//             setProfileLoading(false);
//         }
//     }, [API_URL]);

//     // On mount: restore session and fetch profile
//     useEffect(() => {
//         const storedUser = localStorage.getItem('user');
//         if (token && storedUser) {
//             const parsedUser = JSON.parse(storedUser);
//             setUser(parsedUser);
//             fetchProfile(parsedUser.id);
//         }
//     }, [token]);

//     const _handleAuthSuccess = (token, user) => {
//         localStorage.setItem('token', token);
//         localStorage.setItem('user', JSON.stringify(user));
//         setToken(token);
//         setUser(user);
//         fetchProfile(user.id);
//     };

//     const login = async (email, password) => {
//         try {
//             const res = await axios.post(`${API_URL}/auth/login`, { email, password });
//             _handleAuthSuccess(res.data.token, res.data.user);
//             return { success: true };
//         } catch (error) {
//             return { success: false, message: error.response?.data?.message || "Login failed" };
//         }
//     };

//     const register = async (name, email, password) => {
//         try {
//             const res = await axios.post(`${API_URL}/auth/register`, { name, email, password });
//             _handleAuthSuccess(res.data.token, res.data.user);
//             return { success: true };
//         } catch (error) {
//             return { success: false, message: error.response?.data?.message || "Registration failed" };
//         }
//     };

//     const googleLogin = async (credential) => {
//         try {
//             const res = await axios.post(`${API_URL}/auth/google`, { credential });
//             _handleAuthSuccess(res.data.token, res.data.user);
//             return { success: true };
//         } catch (error) {
//             console.error("AuthContext Google Error:", error);
//             return { success: false, message: "Google Login failed" };
//         }
//     };

//     const logout = () => {
//         localStorage.removeItem('token');
//         localStorage.removeItem('user');
//         setToken(null);
//         setUser(null);
//         setResumeText('');
//         setCampaigns([]);
//         setProposals([]);
//         navigate('/');
//     };

//     return (
//         <AuthContext.Provider value={{
//             user, token,
//             resumeText, setResumeText,
//             campaigns, proposals,
//             profileLoading,
//             fetchProfile,
//             login, register, googleLogin, logout
//         }}>
//             {children}
//         </AuthContext.Provider>
//     );
// };

// export default AuthContext;
import React, { createContext, useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [token, setToken] = useState(localStorage.getItem('token') || null);

    // Profile data from DB (History & Persistence)
    const [resumeText, setResumeText] = useState('');
    const [campaigns, setCampaigns] = useState([]);
    const [proposals, setProposals] = useState([]);
    const [profileLoading, setProfileLoading] = useState(false);

    const navigate = useNavigate();
    const API_URL = 'http://localhost:5000/api';

    // Helper: Generate headers with the latest token
    const getAuthHeaders = useCallback(() => {
        const currentToken = token || localStorage.getItem('token');
        return {
            headers: { Authorization: `Bearer ${currentToken}` }
        };
    }, [token]);

    // 1. Fetch full profile history from backend (Isolated per user)

    const fetchProfile = useCallback(async () => {
        const currentToken = token || localStorage.getItem('token');
        if (!currentToken) return;

        try {
            const res = await axios.get(`${API_URL}/auth/profile`, getAuthHeaders());
            const { user: profileUser, proposals: userProposals, campaigns: userCampaigns } = res.data;
            
            setUser(profileUser); // This fixes the profile display
            setResumeText(profileUser.resume_text || '');
            setProposals(userProposals || []);
            setCampaigns(userCampaigns || []); // Ensure campaigns are set
        } 
        catch (err) 
        {
            if (err.response?.status === 401) logout();
        }
    }, [token, API_URL, getAuthHeaders]);
    // const fetchProfile = useCallback(async () => {
    //     const currentToken = token || localStorage.getItem('token');
    //     if (!currentToken) return;

    //     setProfileLoading(true);
    //     try {
    //         // No need to pass userId in query because Backend extracts it from JWT
    //         const res = await axios.get(`${API_URL}/auth/profile`, getAuthHeaders());
            
    //         const { user: profileUser, proposals: userProposals } = res.data;
            
    //         // Sync states
    //         setResumeText(profileUser.resume_text || '');
    //         setProposals(userProposals || []);
    //         // Campaigns logic can be added here if backend provides it in profile route
    //         if (res.data.campaigns) setCampaigns(res.data.campaigns);

    //     } catch (err) {
    //         console.error("Session Sync Error:", err.message);
    //         if (err.response?.status === 401 || err.response?.status === 403) {
    //             logout(); // Kick out if token is expired/invalid
    //         }
    //     } finally {
    //         setProfileLoading(false);
    //     }
    // }, [token, API_URL, getAuthHeaders]);

    // On App Start: Restore session and history
    useEffect(() => {
        const storedUser = localStorage.getItem('user');
        if (token && storedUser) {
            setUser(JSON.parse(storedUser));
            fetchProfile();
        }
    }, [token]);

    // Helper: Save session data on success
    const _handleAuthSuccess = (newToken, userData) => {
        localStorage.setItem('token', newToken);
        localStorage.setItem('user', JSON.stringify(userData));
        setToken(newToken);
        setUser(userData);
        // fetchProfile will trigger automatically via useEffect because token changed
    };

    // 2. Standard Login
    const login = async (email, password) => {
        try {
            const res = await axios.post(`${API_URL}/auth/login`, { email, password });
            _handleAuthSuccess(res.data.token, res.data.user);
            return { success: true };
        } catch (error) {
            return { success: false, message: error.response?.data?.message || "Login failed" };
        }
    };

    // 3. Standard Registration
    const register = async (name, email, password) => {
        try {
            const res = await axios.post(`${API_URL}/auth/register`, { name, email, password });
            _handleAuthSuccess(res.data.token, res.data.user);
            return { success: true };
        } catch (error) {
            return { success: false, message: error.response?.data?.message || "Registration failed" };
        }
    };

    // 4. Google OAuth Login
    const googleLogin = async (credential) => {
        try {
            const res = await axios.post(`${API_URL}/auth/google`, { credential });
            _handleAuthSuccess(res.data.token, res.data.user);
            return { success: true };
        } catch (error) {
            console.error("Google Auth Error:", error.message);
            return { success: false, message: "Google Login failed" };
        }
    };

    // 5. Logout (Full wipe)
    const logout = () => {
        localStorage.clear(); // Wipe all: token, user, resume
        setToken(null);
        setUser(null);
        setResumeText('');
        setCampaigns([]);
        setProposals([]);
        navigate('/');
    };

    return (
        <AuthContext.Provider value={{
            user, token,
            resumeText, setResumeText,
            campaigns, setCampaigns,
            proposals, setProposals,
            profileLoading,
            fetchProfile,
            getAuthHeaders, // Export this so other pages can use it for API calls
            login, register, googleLogin, logout
        }}>
            {children}
        </AuthContext.Provider>
    );
};

export default AuthContext;