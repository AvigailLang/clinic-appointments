import React, { useContext, useState } from 'react';
import dayjs from 'dayjs';
import { QueuesContext } from '../context/QueuesContext';
import QueueCard from './QueueCard';

const EMPTY_FILTERS = { type: '', date: '', status: '' };

const QueuesList = () => {
    const { queues } = useContext(QueuesContext);
    const [filters, setFilters] = useState(EMPTY_FILTERS);

    const updateFilter = (e) => {
        const { name, value } = e.target;
        setFilters(current => ({ ...current, [name]: value }));
    };

    const filteredQueues = queues.filter(queue =>
        (!filters.type || queue.type === filters.type) &&
        (!filters.date || dayjs(queue.queueDate).format('YYYY-MM-DD') === filters.date) &&
        (!filters.status || queue.isAvailable === (filters.status === 'available'))
    );

    return (
        <div className="queues-list-container">
            <h2>Queue list</h2>

            <div className="queues-filters">
                <div className="form-group">
                    <label htmlFor="filter-type">Doctor type</label>
                    <select id="filter-type" name="type" value={filters.type} onChange={updateFilter}>
                        <option value="">All</option>
                        <option value="Family">Family</option>
                        <option value="Womens">Womens</option>
                        <option value="Children">Children</option>
                    </select>
                </div>
                <div className="form-group">
                    <label htmlFor="filter-date">Date</label>
                    <input id="filter-date" type="date" name="date" value={filters.date} onChange={updateFilter} />
                </div>
                <div className="form-group">
                    <label htmlFor="filter-status">Status</label>
                    <select id="filter-status" name="status" value={filters.status} onChange={updateFilter}>
                        <option value="">All</option>
                        <option value="available">Available</option>
                        <option value="occupied">Occupied</option>
                    </select>
                </div>
                <button type="button" className="clear-filters-btn" onClick={() => setFilters(EMPTY_FILTERS)}>
                    Clear filters
                </button>
            </div>

            {queues.length === 0 ? (
                <p>There are no queues available in the system. Please add a new queue.</p>
            ) : filteredQueues.length === 0 ? (
                <p>No queues match the selected filters.</p>
            ) : (
                <div className="queues-grid">
                    {filteredQueues.map(queue => (
                        <QueueCard key={queue._id} queue={queue} />
                    ))}
                </div>
            )}
        </div>
    );
};

export default QueuesList;
