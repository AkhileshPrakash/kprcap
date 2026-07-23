import React, { useState } from 'react';
import { X, Plus, Calendar as CalendarIcon, MapPin, Tag, FileText } from 'lucide-react';

interface NewODModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: {
    category: string;
    type: 'Internal' | 'External';
    venue: string;
    purpose: string;
    activity: string;
    dates: string[];
  }) => void;
}

export const NewODModal: React.FC<NewODModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
}) => {
  const [type, setType] = useState<'Internal' | 'External'>('External');
  const [category, setCategory] = useState(
    'SSJLTC - Sankara Homes, Plot No. 6, 1st Cross Cut Road, Anna Nagar, Karur, Tamil Nadu - 639002.'
  );
  const [venue, setVenue] = useState('Sankara Homes, Karur');
  const [purpose, setPurpose] = useState('Compititive exam training');
  const [activity, setActivity] = useState('Japanese training');
  const [newDateInput, setNewDateInput] = useState('2026-07-23');
  const [dates, setDates] = useState<string[]>([
    '22-07-2026',
    '23-07-2026',
    '24-07-2026',
  ]);

  if (!isOpen) return null;

  const handleAddDate = () => {
    if (newDateInput && !dates.includes(newDateInput)) {
      setDates([...dates, newDateInput]);
    }
  };

  const handleRemoveDate = (dateToRemove: string) => {
    setDates(dates.filter((d) => d !== dateToRemove));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({
      type,
      category,
      venue,
      purpose,
      activity,
      dates,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div className="fixed inset-0 bg-black/70 backdrop-blur-xs" onClick={onClose} />

      {/* Modal Container */}
      <div className="relative w-full max-w-lg bg-[#262626] text-white rounded-lg shadow-2xl overflow-hidden border border-gray-700 z-10 my-auto">
        {/* Header */}
        <div className="bg-[#173e4d] px-4 py-3 flex items-center justify-between border-b border-gray-700">
          <h2 className="text-base font-bold text-white flex items-center gap-2">
            <Tag className="w-4 h-4 text-orange-400" />
            <span>Apply New On-Duty (OD) Request</span>
          </h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-white p-1 rounded transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-4 space-y-3.5 max-h-[80vh] overflow-y-auto">
          {/* OD Type Selector */}
          <div>
            <label className="block text-xs font-semibold text-gray-300 mb-1">
              OD Type
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setType('External')}
                className={`py-2 px-3 text-xs font-bold rounded transition-colors ${
                  type === 'External'
                    ? 'bg-[#dd6b20] text-white shadow'
                    : 'bg-[#333333] text-gray-400 hover:bg-[#404040]'
                }`}
              >
                External (My Dept.)
              </button>
              <button
                type="button"
                onClick={() => setType('Internal')}
                className={`py-2 px-3 text-xs font-bold rounded transition-colors ${
                  type === 'Internal'
                    ? 'bg-[#3182ce] text-white shadow'
                    : 'bg-[#333333] text-gray-400 hover:bg-[#404040]'
                }`}
              >
                Internal (My Dept.)
              </button>
            </div>
          </div>

          {/* Category / Address */}
          <div>
            <label className="block text-xs font-semibold text-gray-300 mb-1">
              Category & Address
            </label>
            <textarea
              rows={2}
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full bg-[#1e1e1e] border border-gray-700 rounded p-2 text-xs text-white focus:outline-none focus:border-cyan-500"
              required
            />
          </div>

          {/* Purpose & Event Activity */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-gray-300 mb-1">
                Purpose
              </label>
              <input
                type="text"
                value={purpose}
                onChange={(e) => setPurpose(e.target.value)}
                className="w-full bg-[#1e1e1e] border border-gray-700 rounded p-2 text-xs text-white focus:outline-none focus:border-cyan-500"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-300 mb-1">
                Event / Activity
              </label>
              <input
                type="text"
                value={activity}
                onChange={(e) => setActivity(e.target.value)}
                className="w-full bg-[#1e1e1e] border border-gray-700 rounded p-2 text-xs text-white focus:outline-none focus:border-cyan-500"
                required
              />
            </div>
          </div>

          {/* Dates Picker */}
          <div>
            <label className="block text-xs font-semibold text-gray-300 mb-1">
              Select OD Dates
            </label>
            <div className="flex gap-2 mb-2">
              <input
                type="date"
                value={newDateInput}
                onChange={(e) => setNewDateInput(e.target.value)}
                className="bg-[#1e1e1e] border border-gray-700 rounded px-2 py-1 text-xs text-white"
              />
              <button
                type="button"
                onClick={handleAddDate}
                className="bg-[#38a169] hover:bg-[#2f855a] text-white px-3 py-1 text-xs font-semibold rounded flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Date</span>
              </button>
            </div>

            {/* Dates Badges Grid */}
            <div className="flex flex-wrap gap-1.5 p-2 bg-[#1e1e1e] rounded border border-gray-800 min-h-[40px]">
              {dates.map((date) => (
                <span
                  key={date}
                  className="bg-[#333333] text-gray-200 text-[11px] px-2 py-1 rounded flex items-center gap-1 border border-gray-700"
                >
                  <CalendarIcon className="w-3 h-3 text-cyan-400" />
                  <span>{date}</span>
                  <button
                    type="button"
                    onClick={() => handleRemoveDate(date)}
                    className="hover:text-red-400 ml-1 text-xs"
                  >
                    ×
                  </button>
                </span>
              ))}
            </div>
          </div>

          <div className="bg-[#1a2e38] p-2.5 rounded border border-cyan-900/50 text-[11px] text-cyan-300">
            <span className="font-bold">Automatic Prototype Rule:</span> Submitting will automatically approve this OD and apply it to Hours 1–7 (Mentor Hour excluded as per Rule 3).
          </div>

          {/* Buttons */}
          <div className="pt-2 flex justify-end gap-2 border-t border-gray-700">
            <button
              type="button"
              onClick={onClose}
              className="px-3 py-1.5 bg-[#333333] hover:bg-[#404040] text-gray-300 text-xs font-semibold rounded"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-1.5 bg-[#38a169] hover:bg-[#2f855a] text-white text-xs font-bold rounded shadow transition-colors"
            >
              Submit OD Request
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
