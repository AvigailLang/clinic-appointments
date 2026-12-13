import React from 'react';
import { QueuesProvider } from './context/QueuesContext';
import Header from './components/Header';
import QueueList from './components/QueueList';
import AddQueueForm from './components/AddQueueForm';
import ErrorMessage from './components/ErrorMessage';
import './App.css'; 

function App() {
  return (
    <QueuesProvider>
      <div className="App">
        <Header />
        <ErrorMessage />
        <div className="container">
          <AddQueueForm />
          <QueueList />
        </div>
      </div>
    </QueuesProvider>
  );
}

export default App;