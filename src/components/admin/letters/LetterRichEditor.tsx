'use client';

import React, { useRef, useEffect, useState } from 'react';
import {
  Bold,
  Italic,
  Underline as UnderlineIcon,
  AlignLeft,
  AlignCenter,
  AlignRight,
  AlignJustify,
  List,
  ListOrdered,
  Table as TableIcon,
  Plus,
  Trash2,
  ChevronDown,
  X,
  SplitSquareVertical,
  Columns,
  Rows,
} from 'lucide-react';

interface LetterRichEditorProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}

export default function LetterRichEditor({
  value,
  onChange,
  placeholder = 'Ketik isi surat di sini...',
}: LetterRichEditorProps) {
  const editorRef = useRef<HTMLDivElement>(null);
  const isInternalUpdate = useRef(false);

  // Table creation popover state
  const [isTableMenuOpen, setIsTableMenuOpen] = useState(false);
  const [customRows, setCustomRows] = useState(3);
  const [customCols, setCustomCols] = useState(3);
  const [hoverGrid, setHoverGrid] = useState({ rows: 3, cols: 3 });

  // Detect whether cursor is currently inside a table
  const [isInsideTable, setIsInsideTable] = useState(false);
  const tableMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (editorRef.current && !isInternalUpdate.current) {
      if (editorRef.current.innerHTML !== value) {
        editorRef.current.innerHTML = value || '';
      }
    }
    isInternalUpdate.current = false;
  }, [value]);

  // Click outside to close table menu
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (tableMenuRef.current && !tableMenuRef.current.contains(e.target as Node)) {
        setIsTableMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleInput = () => {
    if (editorRef.current) {
      isInternalUpdate.current = true;
      onChange(editorRef.current.innerHTML);
      checkIfInsideTable();
    }
  };

  const exec = (command: string, arg: string | undefined = undefined) => {
    if (editorRef.current) {
      editorRef.current.focus();
      document.execCommand(command, false, arg);
      handleInput();
    }
  };

  // Helper to find table, row, and cell around selection
  const getActiveTableContext = () => {
    const selection = window.getSelection();
    if (!selection || selection.rangeCount === 0) return null;
    let node: Node | null = selection.anchorNode;

    let cell: HTMLTableCellElement | null = null;
    let row: HTMLTableRowElement | null = null;
    let table: HTMLTableElement | null = null;

    while (node && node !== editorRef.current) {
      if (node.nodeName === 'TD' || node.nodeName === 'TH') {
        cell = node as HTMLTableCellElement;
      }
      if (node.nodeName === 'TR') {
        row = node as HTMLTableRowElement;
      }
      if (node.nodeName === 'TABLE') {
        table = node as HTMLTableElement;
        break;
      }
      node = node.parentNode;
    }

    if (table) {
      return { cell, row, table };
    }
    return null;
  };

  const checkIfInsideTable = () => {
    const ctx = getActiveTableContext();
    setIsInsideTable(Boolean(ctx?.table));
  };

  // Insert a new table (Microsoft Word style)
  const insertTable = (rows: number, cols: number) => {
    const validRows = Math.max(1, Math.min(30, rows));
    const validCols = Math.max(1, Math.min(12, cols));

    let tableHtml = `<table style="width:100%; border-collapse: collapse; margin: 14px 0; border: 1px solid #000;">
      <thead>
        <tr>`;
    for (let c = 1; c <= validCols; c++) {
      tableHtml += `<th style="border: 1px solid #000; padding: 6px 10px; background-color: #f1f5f9; text-align: left; font-size: 13px; font-weight: bold;">Kolom ${c}</th>`;
    }
    tableHtml += `</tr></thead><tbody>`;
    for (let r = 1; r < validRows; r++) {
      tableHtml += `<tr>`;
      for (let c = 1; c <= validCols; c++) {
        tableHtml += `<td style="border: 1px solid #000; padding: 6px 10px; font-size: 13px;">&nbsp;</td>`;
      }
      tableHtml += `</tr>`;
    }
    tableHtml += `</tbody></table><p><br></p>`;

    exec('insertHTML', tableHtml);
    setIsTableMenuOpen(false);
  };

  // Add Row below current row
  const handleAddRow = () => {
    const ctx = getActiveTableContext();
    let table = ctx?.table;
    if (!table) {
      const tables = editorRef.current?.querySelectorAll('table');
      if (!tables || tables.length === 0) return;
      table = tables[tables.length - 1];
    }

    const colCount = table.rows[0]?.cells.length || 3;
    const insertIndex = ctx?.row ? ctx.row.rowIndex + 1 : -1;
    const newRow = table.insertRow(insertIndex);

    for (let i = 0; i < colCount; i++) {
      const cell = newRow.insertCell(i);
      cell.style.border = '1px solid #000';
      cell.style.padding = '6px 10px';
      cell.style.fontSize = '13px';
      cell.innerHTML = '&nbsp;';
    }
    handleInput();
  };

  // Delete current row
  const handleDeleteRow = () => {
    const ctx = getActiveTableContext();
    if (!ctx || !ctx.row || !ctx.table) {
      alert('Posisikan kursor pada baris tabel yang ingin dihapus.');
      return;
    }
    if (ctx.table.rows.length <= 1) {
      ctx.table.remove();
    } else {
      ctx.row.remove();
    }
    handleInput();
  };

  // Add Column to the right
  const handleAddColumn = () => {
    const ctx = getActiveTableContext();
    let table = ctx?.table;
    if (!table) {
      const tables = editorRef.current?.querySelectorAll('table');
      if (!tables || tables.length === 0) return;
      table = tables[tables.length - 1];
    }

    const insertIndex = ctx?.cell ? ctx.cell.cellIndex + 1 : -1;
    for (let r = 0; r < table.rows.length; r++) {
      const row = table.rows[r];
      const cell = row.insertCell(insertIndex);
      cell.style.border = '1px solid #000';
      cell.style.padding = '6px 10px';
      cell.style.fontSize = '13px';
      if (r === 0 && row.cells[0]?.tagName === 'TH') {
        cell.style.backgroundColor = '#f1f5f9';
        cell.style.fontWeight = 'bold';
        cell.innerText = `Kolom Baru`;
      } else {
        cell.innerHTML = '&nbsp;';
      }
    }
    handleInput();
  };

  // Delete current column
  const handleDeleteColumn = () => {
    const ctx = getActiveTableContext();
    if (!ctx || !ctx.cell || !ctx.table) {
      alert('Posisikan kursor pada kolom tabel yang ingin dihapus.');
      return;
    }
    const colIndex = ctx.cell.cellIndex;
    const table = ctx.table;
    const totalCols = table.rows[0]?.cells.length || 0;

    if (totalCols <= 1) {
      table.remove();
    } else {
      for (let r = 0; r < table.rows.length; r++) {
        if (table.rows[r].cells[colIndex]) {
          table.rows[r].deleteCell(colIndex);
        }
      }
    }
    handleInput();
  };

  // Delete entire active table
  const handleDeleteTable = () => {
    const ctx = getActiveTableContext();
    if (!ctx || !ctx.table) {
      alert('Posisikan kursor di dalam tabel yang ingin dihapus.');
      return;
    }
    if (confirm('Hapus seluruh tabel ini?')) {
      ctx.table.remove();
      handleInput();
    }
  };

  return (
    <div className="border border-slate-300 dark:border-slate-700 rounded-xl overflow-visible bg-white dark:bg-slate-900 shadow-xs flex flex-col">
      {/* Primary Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-1 p-2 bg-slate-100 dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200">
        <div className="flex flex-wrap items-center gap-1">
          {/* Format Text */}
          <div className="flex items-center space-x-1 border-r border-slate-300 dark:border-slate-700 pr-2 mr-1">
            <button
              type="button"
              onClick={() => exec('bold')}
              className="p-1.5 hover:bg-slate-200 dark:hover:bg-slate-700 rounded transition font-bold"
              title="Tebal (Ctrl+B)"
            >
              <Bold size={15} />
            </button>
            <button
              type="button"
              onClick={() => exec('italic')}
              className="p-1.5 hover:bg-slate-200 dark:hover:bg-slate-700 rounded transition italic"
              title="Miring (Ctrl+I)"
            >
              <Italic size={15} />
            </button>
            <button
              type="button"
              onClick={() => exec('underline')}
              className="p-1.5 hover:bg-slate-200 dark:hover:bg-slate-700 rounded transition underline"
              title="Garis Bawah (Ctrl+U)"
            >
              <UnderlineIcon size={15} />
            </button>
          </div>

          {/* Alignment */}
          <div className="flex items-center space-x-1 border-r border-slate-300 dark:border-slate-700 pr-2 mr-1">
            <button
              type="button"
              onClick={() => exec('justifyLeft')}
              className="p-1.5 hover:bg-slate-200 dark:hover:bg-slate-700 rounded transition"
              title="Rata Kiri"
            >
              <AlignLeft size={15} />
            </button>
            <button
              type="button"
              onClick={() => exec('justifyCenter')}
              className="p-1.5 hover:bg-slate-200 dark:hover:bg-slate-700 rounded transition"
              title="Rata Tengah"
            >
              <AlignCenter size={15} />
            </button>
            <button
              type="button"
              onClick={() => exec('justifyRight')}
              className="p-1.5 hover:bg-slate-200 dark:hover:bg-slate-700 rounded transition"
              title="Rata Kanan"
            >
              <AlignRight size={15} />
            </button>
            <button
              type="button"
              onClick={() => exec('justifyFull')}
              className="p-1.5 hover:bg-slate-200 dark:hover:bg-slate-700 rounded transition"
              title="Rata Kanan Kiri (Justify)"
            >
              <AlignJustify size={15} />
            </button>
          </div>

          {/* Lists */}
          <div className="flex items-center space-x-1 border-r border-slate-300 dark:border-slate-700 pr-2 mr-1">
            <button
              type="button"
              onClick={() => exec('insertUnorderedList')}
              className="p-1.5 hover:bg-slate-200 dark:hover:bg-slate-700 rounded transition"
              title="Bullet List"
            >
              <List size={15} />
            </button>
            <button
              type="button"
              onClick={() => exec('insertOrderedList')}
              className="p-1.5 hover:bg-slate-200 dark:hover:bg-slate-700 rounded transition"
              title="Numbered List"
            >
              <ListOrdered size={15} />
            </button>
          </div>

          {/* Microsoft Word Style Table Dropdown */}
          <div className="relative" ref={tableMenuRef}>
            <button
              type="button"
              onClick={() => setIsTableMenuOpen(!isTableMenuOpen)}
              className="flex items-center gap-1.5 px-2.5 py-1.5 bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-lg text-xs font-semibold hover:bg-slate-50 dark:hover:bg-slate-600 transition text-slate-800 dark:text-slate-100 shadow-2xs"
              title="Sisipkan Tabel (Format Word)"
            >
              <TableIcon size={14} className="text-red-600 dark:text-red-400" />
              <span>Tabel</span>
              <ChevronDown size={12} className="text-slate-400" />
            </button>

            {/* Word-like Table Picker Popover */}
            {isTableMenuOpen && (
              <div className="absolute left-0 top-full mt-2 z-50 bg-white dark:bg-slate-850 border border-slate-200 dark:border-slate-700 rounded-2xl shadow-xl p-4 w-72 animate-in fade-in zoom-in-95">
                <div className="flex items-center justify-between pb-2 mb-3 border-b border-slate-100 dark:border-slate-800">
                  <span className="text-xs font-bold text-slate-800 dark:text-white flex items-center gap-1.5">
                    <TableIcon size={14} className="text-red-500" />
                    <span>Sisipkan Tabel</span>
                  </span>
                  <span className="text-[11px] font-mono font-bold text-red-600 bg-red-50 dark:bg-red-950/60 px-2 py-0.5 rounded">
                    {hoverGrid.cols} × {hoverGrid.rows}
                  </span>
                </div>

                {/* Interactive Grid Hover (8x8) */}
                <div className="mb-4 flex flex-col items-center">
                  <div className="grid grid-cols-8 gap-1 p-1 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg">
                    {Array.from({ length: 8 }).map((_, rIdx) =>
                      Array.from({ length: 8 }).map((_, cIdx) => {
                        const r = rIdx + 1;
                        const c = cIdx + 1;
                        const isHighlighted = r <= hoverGrid.rows && c <= hoverGrid.cols;
                        return (
                          <div
                            key={`${r}-${c}`}
                            onMouseEnter={() => setHoverGrid({ rows: r, cols: c })}
                            onClick={() => insertTable(r, c)}
                            className={`w-4 h-4 rounded-xs border cursor-pointer transition-colors ${
                              isHighlighted
                                ? 'bg-red-500 border-red-600'
                                : 'bg-white dark:bg-slate-800 border-slate-300 dark:border-slate-700'
                            }`}
                          />
                        );
                      })
                    )}
                  </div>
                  <p className="text-[10px] text-slate-400 mt-1">Sorot kotak untuk memilih ukuran</p>
                </div>

                {/* Custom input numbers */}
                <div className="space-y-2.5 pt-2 border-t border-slate-100 dark:border-slate-800">
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div>
                      <label className="block text-[11px] font-medium text-slate-600 dark:text-slate-400 mb-1">
                        Jml Kolom
                      </label>
                      <input
                        type="number"
                        min={1}
                        max={12}
                        value={customCols}
                        onChange={(e) => setCustomCols(parseInt(e.target.value, 10) || 1)}
                        className="w-full px-2 py-1 text-xs border border-slate-300 dark:border-slate-700 rounded bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-medium text-slate-600 dark:text-slate-400 mb-1">
                        Jml Baris
                      </label>
                      <input
                        type="number"
                        min={1}
                        max={30}
                        value={customRows}
                        onChange={(e) => setCustomRows(parseInt(e.target.value, 10) || 1)}
                        className="w-full px-2 py-1 text-xs border border-slate-300 dark:border-slate-700 rounded bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                      />
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => insertTable(customRows, customCols)}
                    className="w-full py-1.5 bg-red-600 hover:bg-red-700 text-white rounded-lg text-xs font-bold transition shadow-xs"
                  >
                    Buat Tabel {customCols} × {customRows}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Quick hint */}
        <span className="text-[11px] text-slate-400 px-1 hidden sm:inline">
          {isInsideTable ? '💡 Sedang aktif di dalam tabel' : 'Klik teks untuk memformat'}
        </span>
      </div>

      {/* Secondary Table Tools Bar (Add/Remove Rows & Columns like Microsoft Word) */}
      <div className="flex flex-wrap items-center gap-1.5 px-3 py-1.5 bg-slate-50 dark:bg-slate-850 border-b border-slate-200 dark:border-slate-700/60 text-xs">
        <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1 mr-1">
          <TableIcon size={12} />
          <span>Kelola Tabel:</span>
        </span>

        {/* Row Operations */}
        <div className="flex items-center gap-1 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg p-0.5">
          <button
            type="button"
            onClick={handleAddRow}
            className="flex items-center gap-1 px-2 py-1 hover:bg-slate-100 dark:hover:bg-slate-700 rounded text-slate-700 dark:text-slate-200 text-[11px] font-medium transition"
            title="Tambah 1 baris baru ke bawah"
          >
            <Plus size={11} className="text-emerald-600" />
            <span>Baris</span>
          </button>
          <button
            type="button"
            onClick={handleDeleteRow}
            className="flex items-center gap-1 px-2 py-1 hover:bg-red-50 dark:hover:bg-red-950/40 rounded text-red-600 text-[11px] font-medium transition"
            title="Hapus baris tempat kursor berada"
          >
            <Trash2 size={11} />
            <span>Baris</span>
          </button>
        </div>

        {/* Column Operations */}
        <div className="flex items-center gap-1 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg p-0.5">
          <button
            type="button"
            onClick={handleAddColumn}
            className="flex items-center gap-1 px-2 py-1 hover:bg-slate-100 dark:hover:bg-slate-700 rounded text-slate-700 dark:text-slate-200 text-[11px] font-medium transition"
            title="Tambah 1 kolom baru ke samping kanan"
          >
            <Plus size={11} className="text-blue-600" />
            <span>Kolom</span>
          </button>
          <button
            type="button"
            onClick={handleDeleteColumn}
            className="flex items-center gap-1 px-2 py-1 hover:bg-red-50 dark:hover:bg-red-950/40 rounded text-red-600 text-[11px] font-medium transition"
            title="Hapus kolom tempat kursor berada"
          >
            <Trash2 size={11} />
            <span>Kolom</span>
          </button>
        </div>

        {/* Delete Whole Table */}
        <button
          type="button"
          onClick={handleDeleteTable}
          className="flex items-center gap-1 px-2 py-1 text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40 rounded-lg text-[11px] font-medium transition ml-auto"
          title="Hapus seluruh tabel yang sedang aktif"
        >
          <Trash2 size={11} />
          <span>Hapus Tabel</span>
        </button>
      </div>

      {/* Editor Content Editable */}
      <div
        ref={editorRef}
        contentEditable
        onInput={handleInput}
        onClick={checkIfInsideTable}
        onKeyUp={checkIfInsideTable}
        className="p-4 min-h-[220px] max-h-[480px] overflow-y-auto focus:outline-none text-slate-800 dark:text-slate-100 font-serif leading-relaxed text-[15px]"
        style={{ wordBreak: 'break-word' }}
        data-placeholder={placeholder}
      />
    </div>
  );
}
