import React, { useContext } from 'react';
import dayjs from 'dayjs';
import { QueuesContext } from '../context/QueuesContext';

const QueueCard = ({ queue }) => {
    const { changeStatus, deleteQueue } = useContext(QueuesContext);

    return (
        <div className={`queue-card ${queue.isAvailable ? 'available' : 'occupied'}`}>
            <p>Type:{queue.type}</p>
            <h3>Date: {dayjs(queue.queueDate).format('DD/MM/YYYY HH:mm')}</h3>
            <p>Treatment price: ${queue.price}</p>
            <p className="status-text">
                Status: <strong>{queue.isAvailable ? 'Available' : 'Occupied'}</strong>
            </p>
            <div className="card-actions">
                <button className="status-btn" onClick={() => changeStatus(queue._id)}>
                    Change Status
                </button>
                <button className="delete-btn" onClick={() => deleteQueue(queue._id)}>
                    Delete
                </button>
            </div>
        </div>
    );
};

export default QueueCard;