import React, { useState, useContext } from 'react';
import { QueuesContext } from '../context/QueuesContext';
import { DemoContainer } from '@mui/x-date-pickers/internals/demo';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { DateTimePicker } from '@mui/x-date-pickers/DateTimePicker';
import dayjs from 'dayjs';

const MIN_PRICE = 20;

// The next full hour, so the initial value is always in the future
const getDefaultDate = () => dayjs().add(1, 'hour').startOf('hour');

const AddQueueForm = () => {
    const { addQueue } = useContext(QueuesContext);

    const [type, setType] = useState('Family');
    const [queueDate, setQueueDate] = useState(getDefaultDate);
    const [price, setPrice] = useState('');
    const [isAvailable, setIsAvailable] = useState(true);
    const [formError, setFormError] = useState('');
    const [isSaving, setIsSaving] = useState(false);

    const validate = () => {
        if (!queueDate || !queueDate.isValid() || !price) return 'All fields must be filled in!';
        if (!queueDate.isAfter(dayjs())) return 'The appointment must be in the future';
        if (Number(price) < MIN_PRICE) return `The price must be at least ${MIN_PRICE}`;
        return '';
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        const validationError = validate();
        setFormError(validationError);
        if (validationError) return;

        setIsSaving(true);
        const isAdded = await addQueue({
            type,
            queueDate: queueDate.toISOString(),
            price: Number(price),
            isAvailable
        });
        setIsSaving(false);

        // On failure the form keeps its values, so the user can correct them
        if (!isAdded) return;

        setType('Family');
        setQueueDate(getDefaultDate());
        setPrice('');
        setIsAvailable(true);
    };

    return (
        <form className="add-queue-form" onSubmit={handleSubmit}>
            <h3>+ Schedule a new appointment</h3>

            <div className="form-group">
                <label htmlFor="queue-type">What type of doctor are you interested in?</label>
                <select id="queue-type" value={type} onChange={(e) => setType(e.target.value)}>
                    <option value="Family">Family</option>
                    <option value="Womens">Womens</option>
                    <option value="Children">Children</option>
                </select>
            </div>

            <div className="form-group">
                <label>Date selection</label>
            </div>
            <LocalizationProvider dateAdapter={AdapterDayjs}>
                <DemoContainer components={['DateTimePicker']}>
                    <DateTimePicker
                        label="date"
                        value={queueDate}
                        onChange={setQueueDate}
                    />
                </DemoContainer>
            </LocalizationProvider>

            <div className="form-group">
                <label htmlFor="queue-price">Treatment price</label>
                <input
                    id="queue-price"
                    type="number"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    required
                />
            </div>

            <div className="form-group checkbox-group">
                <label>
                    <input
                        type="checkbox"
                        checked={isAvailable}
                        onChange={(e) => setIsAvailable(e.target.checked)}
                    />
                    The queue is available immediately.
                </label>
            </div>

            {formError && <p className="form-error" role="alert" dir="ltr">{formError}</p>}

            <button type="submit" className="submit-btn" disabled={isSaving}>Add a queue</button>
        </form>
    );
};

export default AddQueueForm;
