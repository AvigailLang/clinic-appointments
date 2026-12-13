import React, { useContext } from 'react';
import { QueuesContext } from '../context/QueuesContext';

const ErrorMessage = () => {
    const { error, clearError } = useContext(QueuesContext);

    if (!error) return null;

    return (
        <div className="error-message" role="alert" dir="ltr">
            <span>{error}</span>
            <button type="button" onClick={clearError} aria-label="Close message">×</button>
        </div>
    );
};

export default ErrorMessage;
