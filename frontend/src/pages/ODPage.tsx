import React, { useState, useEffect } from 'react';
import {
  FileText,
  Search,
  Filter,
  RotateCcw,
  Plus,
  Eye,
  MoreVertical,
  Trash2,
} from 'lucide-react';
import { ODRequest, User } from '../types';
import { api } from '../services/api';
import { NewODModal } from '../components/NewODModal';

interface ODPageProps {
  currentUser: User;
}

export const ODPage: React.FC<ODPageProps> = ({ currentUser }) => {
  const [odRequests, setOdRequests] = useState<ODRequest[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [activeOptionsTicket, setActiveOptionsTicket] = useState<number | null>(null);

  const fetchODs = async () => {
    setLoading(true);
    try {
      const data = await api.getODs(currentUser.registerNumber);
      setOdRequests(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchODs();
  }, [currentUser.registerNumber]);

  const handleCreateOD = async (data: any) => {
    try {
      await api.createOD(data);
      fetchODs();
      alert('OD Request submitted & approved successfully! Attendance updated.');
    } catch (err) {
      alert('Failed to submit OD request.');
    }
  };

  const handleDeleteOD = async (odId: string, ticketNum: number) => {
    if (
      window.confirm(
        `Are you sure you want to delete OD Ticket #${ticketNum}? (Rule 7: Deleting OD restores original attendance)`
      )
    ) {
      try {
        await api.deleteOD(odId);
        fetchODs();
        alert(`OD Ticket #${ticketNum} deleted! Original attendance restored.`);
      } catch (err) {
        alert('Failed to delete OD request.');
      }
    }
  };

  const filteredODs = odRequests.filter((od) =>
    od.ticket.toString().includes(searchQuery) ||
    od.purpose.toLowerCase().includes(searchQuery.toLowerCase()) ||
    od.activity.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="max-w-md mx-auto p-3 space-y-3 pb-12 text-gray-900 dark:text-gray-100">
      {/* Top Action Toolbar */}
      <div className="flex items-center gap-2">
        {/* Stu Icon Indicator */}
        <div className="flex items-center gap-1 text-xs font-bold text-gray-700 dark:text-gray-200 bg-gray-200 dark:bg-[#262626] px-2.5 py-2 rounded">
          <FileText className="w-4 h-4 text-cyan-500" />
          <span className="truncate max-w-[40px]">Stu...</span>
        </div>

        {/* Search Input Box */}
        <div className="relative flex-1">
          <input
            type="text"
            placeholder="Search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-[#1e1e1e] border border-gray-700 text-white placeholder-gray-400 text-xs px-3 py-2 pr-8 rounded focus:outline-none focus:border-cyan-400"
          />
          <Search className="w-3.5 h-3.5 text-gray-400 absolute right-2.5 top-2.5" />
        </div>

        {/* Action Buttons */}
        <button
          onClick={() => alert('Filter clicked')}
          className="w-9 h-9 rounded bg-[#38a169] hover:bg-[#2f855a] text-white flex items-center justify-center transition-colors"
          title="Filter"
        >
          <Filter className="w-4 h-4" />
        </button>

        <button
          onClick={fetchODs}
          className="w-9 h-9 rounded bg-[#2b3e4a] hover:bg-[#344b5a] text-white flex items-center justify-center transition-colors"
          title="Refresh"
        >
          <RotateCcw className="w-4 h-4" />
        </button>

        <button
          onClick={() => setIsModalOpen(true)}
          className="w-9 h-9 rounded bg-[#3182ce] hover:bg-[#2b6cb0] text-white flex items-center justify-center transition-colors shadow"
          title="New OD Request"
        >
          <Plus className="w-5 h-5" />
        </button>
      </div>

      {/* Ticket Cards List */}
      <div className="space-y-4">
        {filteredODs.map((od) => (
          <div
            key={od.id}
            className="bg-white dark:bg-[#262626] border border-gray-200 dark:border-gray-800 rounded-lg p-3 shadow-md space-y-3 relative overflow-hidden"
          >
            {/* Ticket & Status Row */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <span className="text-xs font-semibold text-gray-500 dark:text-gray-400">
                  Ticket
                </span>
                <span className="text-sm font-bold text-gray-900 dark:text-white">
                  {od.ticket}
                </span>
              </div>

              <span className="bg-[#1c452c] text-[#48bb78] border border-[#2f855a]/40 text-xs font-bold px-3 py-0.5 rounded-md">
                {od.status}
              </span>
            </div>

            {/* ACY Row */}
            <div className="flex items-center gap-4 text-xs">
              <span className="font-semibold text-gray-500 dark:text-gray-400">
                ACY
              </span>
              <div className="flex items-center gap-1">
                <span className="font-bold text-gray-800 dark:text-gray-200">
                  {od.academicYear}
                </span>
                <span className="bg-[#3182ce]/20 text-[#63b3ed] text-[10px] font-bold px-2 py-0.5 rounded">
                  {od.semester}
                </span>
              </div>
            </div>

            {/* User Row */}
            <div className="flex items-center gap-3 pt-1">
              <span className="text-xs font-semibold text-gray-500 dark:text-gray-400 w-12">
                User
              </span>

              <div className="flex items-center gap-2">
                <div className="w-10 h-10 rounded-full overflow-hidden border border-gray-600 flex-shrink-0 bg-[#1e1e1e] flex items-center justify-center relative">
                  {od.user.photoUrl || currentUser.photoUrl ? (
                    <img
                      src={od.user.photoUrl || currentUser.photoUrl}
                      alt={od.user.name}
                      className="w-full h-full object-cover relative z-10"
                      onError={(e) => {
                        (e.currentTarget as HTMLElement).style.display = 'none';
                      }}
                    />
                  ) : null}
                  <span className="absolute text-[8px] font-bold text-gray-300 uppercase">
                    {od.user.name ? od.user.name.slice(0, 2) : 'ST'}
                  </span>
                </div>

                <div className="flex flex-col">
                  <div className="flex items-center gap-1.5">
                    <span className="bg-[#333333] text-gray-200 text-[11px] font-bold px-2 py-0.5 rounded">
                      {od.user.registerNumber}
                    </span>
                    <span className="bg-[#243746] text-cyan-300 text-[11px] font-bold px-1.5 py-0.5 rounded">
                      {od.user.gender}
                    </span>
                    <span className="bg-[#7b4618] text-amber-200 text-[10px] font-bold px-1.5 py-0.5 rounded">
                      {od.user.role}
                    </span>
                  </div>
                  <span className="text-xs font-bold text-gray-900 dark:text-white mt-0.5 uppercase tracking-wide">
                    {od.user.name}
                  </span>
                </div>
              </div>
            </div>

            {/* All Availed Row */}
            <div className="flex items-center gap-3 text-xs">
              <span className="font-semibold text-gray-500 dark:text-gray-400 w-16">
                All Availed
              </span>
              <span className="font-medium text-gray-800 dark:text-gray-200">
                Internal: {od.allAvailed.internal}, External: {od.allAvailed.external}
              </span>
            </div>

            {/* Category & Address */}
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold text-gray-500 dark:text-gray-400 w-16">
                  Category
                </span>
                <span className="bg-[#dd6b20] text-white text-[11px] font-bold px-2.5 py-0.5 rounded">
                  {od.type} (My Dept.)
                </span>
              </div>
              <p className="text-[11px] text-gray-700 dark:text-gray-300 pl-20 leading-relaxed">
                {od.category}
              </p>
            </div>

            {/* Purpose */}
            <div className="flex items-start gap-3 text-xs">
              <span className="font-semibold text-gray-500 dark:text-gray-400 w-16">
                Purpose
              </span>
              <span className="font-medium text-gray-800 dark:text-gray-200">
                {od.purpose}
              </span>
            </div>

            {/* Tag Overlay Badge & Activity */}
            <div className="space-y-1 relative">
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold text-gray-500 dark:text-gray-400 w-16 leading-tight">
                  Event | Activity
                </span>
                <span className="font-medium text-xs text-gray-800 dark:text-gray-200">
                  {od.activity}
                </span>
              </div>

              <div className="inline-block bg-[#333333] text-gray-300 text-[11px] font-medium px-3 py-1 rounded-md mt-1 border border-gray-700">
                On-Duty (OD)
              </div>
            </div>

            {/* Dates Pills Grid */}
            <div className="flex items-start gap-3 text-xs pt-1">
              <span className="font-semibold text-gray-500 dark:text-gray-400 w-16">
                Dates
              </span>
              <div className="grid grid-cols-3 gap-1.5 flex-1">
                {od.dates.map((dateStr) => (
                  <span
                    key={dateStr}
                    className="bg-gray-100 dark:bg-[#333333] border border-gray-200 dark:border-gray-700 text-gray-800 dark:text-gray-200 text-[10px] font-medium px-2 py-1 rounded text-center"
                  >
                    {dateStr}
                  </span>
                ))}
              </div>
            </div>

            {/* Footer Buttons */}
            <div className="pt-2 border-t border-gray-200 dark:border-gray-700/60 flex items-center justify-end gap-2">
              <button
                onClick={() => alert(`Details for Ticket #${od.ticket}:\nVenue: ${od.venue}\nPurpose: ${od.purpose}`)}
                className="bg-[#243a48] hover:bg-[#2e4a5c] text-cyan-400 font-semibold text-xs px-3 py-1.5 rounded flex items-center gap-1.5 transition-colors"
              >
                <Eye className="w-3.5 h-3.5" />
                <span>Details</span>
              </button>

              <div className="relative">
                <button
                  onClick={() =>
                    setActiveOptionsTicket(
                      activeOptionsTicket === od.ticket ? null : od.ticket
                    )
                  }
                  className="bg-gray-200 dark:bg-[#333333] hover:bg-gray-300 dark:hover:bg-[#404040] text-gray-800 dark:text-gray-200 font-semibold text-xs px-3 py-1.5 rounded flex items-center gap-1 transition-colors"
                >
                  <MoreVertical className="w-3.5 h-3.5" />
                  <span>Options</span>
                </button>

                {/* Options Dropdown */}
                {activeOptionsTicket === od.ticket && (
                  <div className="absolute right-0 bottom-full mb-1 w-48 bg-[#1e1e1e] border border-gray-700 rounded-md shadow-xl p-1 z-30">
                    <button
                      onClick={() => {
                        setActiveOptionsTicket(null);
                        handleDeleteOD(od.id, od.ticket);
                      }}
                      className="w-full text-left px-3 py-2 text-xs text-red-400 hover:bg-[#333333] rounded flex items-center gap-2 font-semibold"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Delete OD (Restore Attendance)</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Pagination Footer */}
      <div className="bg-white dark:bg-[#262626] border border-gray-200 dark:border-gray-800 rounded-lg p-2.5 flex items-center justify-between text-xs text-gray-700 dark:text-gray-300 shadow-sm mt-4">
        <div className="flex items-center gap-2">
          <span>Items per page:</span>
          <select className="bg-gray-100 dark:bg-[#333333] border border-gray-300 dark:border-gray-700 rounded px-2 py-0.5 text-xs text-white">
            <option value="10">10</option>
            <option value="25">25</option>
          </select>
        </div>

        <span>1-{filteredODs.length} of {filteredODs.length}</span>

        <div className="flex items-center gap-1 font-bold text-gray-400">
          <button className="p-1 hover:text-white disabled:opacity-30" disabled>&lt;&lt;</button>
          <button className="p-1 hover:text-white disabled:opacity-30" disabled>&lt;</button>
          <span className="px-1 text-white">1</span>
          <button className="p-1 hover:text-white disabled:opacity-30" disabled>&gt;</button>
          <button className="p-1 hover:text-white disabled:opacity-30" disabled>&gt;&gt;</button>
        </div>
      </div>

      {/* Modal */}
      <NewODModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleCreateOD}
      />
    </div>
  );
};
