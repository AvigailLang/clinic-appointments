import React, { createContext, useState, useEffect } from 'react';
import axios from 'axios';

const API_URL = 'http://localhost:5000/api/queues';

export const QueuesContext = createContext();

// Prefers the server's explanation, and falls back to a general message
const getErrorMessage = (error, fallback) => {
    if (!error.response) {
        return `${fallback} The server is not responding.`;
    }
    return error.response.data?.message || fallback;
};

export const QueuesProvider = ({ children }) => {
    const [queues, setQueues] = useState([]);
    const [error, setError] = useState('');

    // Runs a request, and shows the user a message if it fails. Returns whether it succeeded.
    const runRequest = async (request, fallback) => {
        try {
            await request();
            setError('');
            return true;
        } catch (err) {
            console.error(fallback, err);
            setError(getErrorMessage(err, fallback));
            return false;
        }
    };

    const fetchQueues = () => runRequest(async () => {
        const response = await axios.get(API_URL);
        setQueues(response.data);
    }, 'Could not load the appointments.');

    useEffect(() => {
        fetchQueues();
    }, []);

    const addQueue = (queueData) => runRequest(async () => {
        const response = await axios.post(API_URL, queueData);
        setQueues(current => [...current, response.data]);
    }, 'Could not add the appointment.');

    const changeStatus = (id) => runRequest(async () => {
        const response = await axios.put(`${API_URL}/${id}`);
        setQueues(current => current.map(queue => queue._id === id ? response.data : queue));
    }, 'Could not change the status.');

    const deleteQueue = (id) => runRequest(async () => {
        await axios.delete(`${API_URL}/${id}`);
        setQueues(current => current.filter(queue => queue._id !== id));
    }, 'Could not delete the appointment.');

    const clearError = () => setError('');

    return (
        <QueuesContext.Provider value={{ queues, error, clearError, addQueue, changeStatus, deleteQueue }}>
            {children}
        </QueuesContext.Provider>
    );
};
