import React, { useState, useEffect, useMemo } from 'react';
import { DndContext, useDraggable, useDroppable } from '@dnd-kit/core';
import './App.css';
import { initTelegramThemeSync, sendData, canSend, showAlert } from './telegram.js';

function DraggableItem({ id, children, onDelete }) {
  const { attributes, listeners, setNodeRef, transform } = useDraggable({ id });
  const style = {
    transform: transform ? `translate3d(${transform.x}px, ${transform.y}px, 0)` : undefined,
  };
  return (
    <div
      ref={setNodeRef}
      style={style}
      {...listeners}
      {...attributes}
      className="card bg-base-100 shadow-sm mb-2 flex flex-row items-center justify-between cursor-move"
    >
      <div className="card-body py-2 px-4 flex flex-row items-center justify-between w-full">
        <span className="text-base">{children}</span>
        <button
          className="btn btn-ghost btn-xs text-error"
          onClick={() => onDelete(id)}
          aria-label="Delete"
        >
          ✕
        </button>
      </div>
    </div>
  );
}

function DroppableArea({ id, person, onDrop, onDeletePerson, onUpdateName, children }) {
  const { setNodeRef } = useDroppable({ id });
  return (
    <div
      ref={setNodeRef}
      className="card bg-base-200 border-dashed border-2 border-base-300 p-4 min-h-[160px] h-full"
    >
      <div className="flex flex-row items-center gap-2 mb-2">
        <input
          className="input input-bordered input-sm flex-1"
          value={person.name}
          onChange={e => onUpdateName(person.id, e.target.value)}
          placeholder="Enter name"
        />
        <button
          className="btn btn-ghost btn-xs text-error"
          onClick={() => onDeletePerson(person.id)}
          aria-label="Delete person"
        >
          ✕
        </button>
      </div>
      {children}
    </div>
  );
}

function App() {
  const [items, setItems] = useState([]);
  const [people, setPeople] = useState([]);
  const [formData, setFormData] = useState({
    item: '',
    bill: '',
    count: 1
  });
  const [isTelegram, setIsTelegram] = useState(false);
  const [sentOnce, setSentOnce] = useState(false);

  useEffect(() => {
    const { tg } = initTelegramThemeSync();
    if (tg) {
      setIsTelegram(true);
      // Adjust background to Telegram theme if available
      const bg = tg.themeParams?.bg_color;
      if (bg) document.body.style.backgroundColor = bg;
    }
  }, []);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleAddItem = (event) => {
    event.preventDefault();
    const { item, bill, count } = formData;
    const newBill = parseFloat(bill);
    const itemCount = parseInt(count) || 1;
    if (item && !isNaN(newBill) && newBill > 0 && itemCount > 0) {
      setItems([...items, {
        id: `item-${Date.now()}`,
        name: item,
        bill: newBill,
        count: itemCount,
        totalBill: newBill * itemCount
      }]);
      setFormData({ item: '', bill: '', count: 1 });
    }
  };

  const handleAddPerson = () => {
    setPeople([
      ...people,
      {
        id: `person-${Date.now()}`,
        name: `Person ${people.length + 1}`
      }
    ]);
  };

  const handleDeletePerson = (personId) => {
    setPeople(people.filter(p => p.id !== personId));
    setItems(items.map(item =>
      item.person === personId ? { ...item, person: undefined } : item
    ));
  };

  const handleUpdatePersonName = (personId, newName) => {
    setPeople(people.map(p =>
      p.id === personId ? { ...p, name: newName } : p
    ));
  };

  const handleDeleteItem = (itemId) => {
    setItems(items.filter(item => item.id !== itemId));
  };

  const handleDragEnd = (event) => {
    const { active, over } = event;
    if (over && active.id !== over.id) {
      setItems(items.map(item =>
        item.id === active.id ? { ...item, person: over.id } : item
      ));
    }
  };

  const calculateTotal = (personId) => {
    return items
      .filter((item) => item.person === personId)
      .reduce((total, item) => total + item.totalBill, 0);
  };

  const grandTotal = items.reduce((total, item) => total + item.totalBill, 0);
  const unassignedTotal = items
    .filter(item => !item.person)
    .reduce((total, item) => total + item.totalBill, 0);

  const perPersonSummary = useMemo(() => {
    return people.map(p => ({
      id: p.id,
      name: p.name,
      total: calculateTotal(p.id),
      items: items.filter(i => i.person === p.id).map(i => ({
        id: i.id,
        name: i.name,
        count: i.count,
        price: i.bill,
        total: i.totalBill
      }))
    }));
  }, [people, items]);

  const payload = useMemo(() => ({
    grandTotal,
    unassignedTotal,
    people: perPersonSummary,
    unassignedItems: items.filter(i => !i.person).map(i => ({
      id: i.id,
      name: i.name,
      count: i.count,
      price: i.bill,
      total: i.totalBill
    }))
  }), [grandTotal, unassignedTotal, perPersonSummary, items]);

  const handleSendToTelegram = () => {
    if (!canSend()) {
      showAlert('Not running inside Telegram WebApp environment.');
      return;
    }
    const ok = sendData(payload);
    if (ok) {
      setSentOnce(true);
      showAlert('Bill summary sent to bot.');
    }
  };

  return (
    <DndContext onDragEnd={handleDragEnd}>
      <div className="max-w-5xl mx-auto p-4">
        <h1 className="text-3xl font-bold text-center mb-2">Split Bill App</h1>
        {isTelegram && (
          <p className="text-center text-sm mb-4 text-base-content/70">Telegram WebApp detected</p>
        )}
        <div className="bg-base-200 rounded-xl p-4 mb-6">
          <form onSubmit={handleAddItem} className="flex flex-col md:flex-row gap-2 md:gap-4 items-center">
            <input
              className="input input-bordered w-full md:w-1/3"
              name="item"
              placeholder="Item name"
              value={formData.item}
              onChange={handleInputChange}
              required
            />
            <input
              className="input input-bordered w-full md:w-1/4"
              name="bill"
              placeholder="Price per item"
              type="number"
              min="0.01"
              step="0.01"
              value={formData.bill}
              onChange={handleInputChange}
              required
            />
            <input
              className="input input-bordered w-full md:w-1/6"
              name="count"
              placeholder="Count"
              type="number"
              min="1"
              value={formData.count}
              onChange={handleInputChange}
              required
            />
            <button className="btn btn-primary w-full md:w-auto" type="submit">
              Add Item
            </button>
            <button className="btn btn-outline w-full md:w-auto" type="button" onClick={handleAddPerson}>
              Add Person
            </button>
          </form>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <div className="bg-base-100 rounded-xl p-4 mb-2">
              <div className="font-semibold text-lg mb-1">Items (Total: ${grandTotal.toFixed(2)})</div>
              <div className="text-sm text-base-content/60 mb-2">Unassigned: ${unassignedTotal.toFixed(2)}</div>
              {items.filter(item => !item.person).length === 0 && (
                <div className="text-base-content/40 italic">No unassigned items</div>
              )}
              {items
                .filter(item => !item.person)
                .map((item) => (
                  <DraggableItem
                    key={item.id}
                    id={item.id}
                    onDelete={handleDeleteItem}
                  >
                    {item.name} {item.count > 1 ? `(${item.count}x)` : ''} - ${item.totalBill.toFixed(2)}
                  </DraggableItem>
                ))}
              {isTelegram && (
                <button
                  type="button"
                  disabled={items.length === 0}
                  onClick={handleSendToTelegram}
                  className="btn btn-success btn-sm mt-2 w-full"
                >
                  {sentOnce ? 'Resend Summary to Bot' : 'Send Summary to Bot'}
                </button>
              )}
            </div>
          </div>
          <div className="md:col-span-2">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {people.map((person) => (
                <DroppableArea
                  key={person.id}
                  id={person.id}
                  person={person}
                  onDeletePerson={handleDeletePerson}
                  onUpdateName={handleUpdatePersonName}
                >
                  <div className="min-h-[60px]">
                    {items
                      .filter((item) => item.person === person.id)
                      .map((item) => (
                        <DraggableItem
                          key={item.id}
                          id={item.id}
                          onDelete={handleDeleteItem}
                        >
                          {item.name} {item.count > 1 ? `(${item.count}x)` : ''} - ${item.totalBill.toFixed(2)}
                        </DraggableItem>
                      ))}
                  </div>
                  <div className="mt-2 pt-2 border-t border-base-300 font-semibold">
                    Total: ${calculateTotal(person.id).toFixed(2)}
                  </div>
                </DroppableArea>
              ))}
            </div>
          </div>
        </div>
      </div>
    </DndContext>
  );
}

export default App;
