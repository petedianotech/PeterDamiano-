'use client';

import React, { useRef, useEffect, useState, useCallback } from 'react';
import { 
  Bold, 
  Italic, 
  Underline, 
  Strikethrough,
  List, 
  ListOrdered, 
  Heading2, 
  Heading3, 
  Quote, 
  Code, 
  Link as LinkIcon, 
  RemoveFormatting, 
  Eye, 
  Code2
} from 'lucide-react';

interface RichWYSIWYGEditorProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  minHeight?: string;
}

export default function RichWYSIWYGEditor({
  value,
  onChange,
  placeholder = 'Write or paste your formatted article here...',
  minHeight = '240px'
}: RichWYSIWYGEditorProps) {
  const editorRef = useRef<HTMLDivElement>(null);
  const [isHtmlMode, setIsHtmlMode] = useState(false);

  // Synchronize incoming external value to DOM element
  useEffect(() => {
    if (editorRef.current && !isHtmlMode) {
      if (editorRef.current.innerHTML !== (value || '')) {
        editorRef.current.innerHTML = value || '';
      }
    }
  }, [value, isHtmlMode]);

  const handleInput = useCallback(() => {
    if (editorRef.current) {
      onChange(editorRef.current.innerHTML);
    }
  }, [onChange]);

  const exec = (command: string, val: string | undefined = undefined) => {
    if (typeof document !== 'undefined') {
      document.execCommand(command, false, val);
      handleInput();
      editorRef.current?.focus();
    }
  };

  const handleLink = () => {
    const url = prompt('Enter link URL (e.g. https://...):');
    if (url) {
      exec('createLink', url);
    }
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLDivElement>) => {
    // Let browser paste native HTML / formatted text naturally, then trigger update
    setTimeout(handleInput, 0);
  };

  return (
    <div className="w-full rounded-2xl border border-white/15 bg-[#0a0a0e] overflow-hidden flex flex-col shadow-inner">
      {/* Editor Toolbar */}
      <div className="bg-[#14141a] border-b border-white/10 px-3 py-2 flex flex-wrap items-center gap-1 sm:gap-1.5 select-none">
        <button
          type="button"
          onClick={() => exec('bold')}
          title="Bold (Ctrl+B)"
          className="p-1.5 rounded-lg text-gray-300 hover:text-white hover:bg-white/10 transition-colors"
        >
          <Bold className="w-4 h-4" />
        </button>

        <button
          type="button"
          onClick={() => exec('italic')}
          title="Italic (Ctrl+I)"
          className="p-1.5 rounded-lg text-gray-300 hover:text-white hover:bg-white/10 transition-colors"
        >
          <Italic className="w-4 h-4" />
        </button>

        <button
          type="button"
          onClick={() => exec('underline')}
          title="Underline (Ctrl+U)"
          className="p-1.5 rounded-lg text-gray-300 hover:text-white hover:bg-white/10 transition-colors"
        >
          <Underline className="w-4 h-4" />
        </button>

        <button
          type="button"
          onClick={() => exec('strikeThrough')}
          title="Strikethrough"
          className="p-1.5 rounded-lg text-gray-300 hover:text-white hover:bg-white/10 transition-colors"
        >
          <Strikethrough className="w-4 h-4" />
        </button>

        <div className="h-4 w-px bg-white/15 mx-1" />

        <button
          type="button"
          onClick={() => exec('formatBlock', '<h2>')}
          title="Heading 2"
          className="p-1.5 rounded-lg text-gray-300 hover:text-white hover:bg-white/10 transition-colors flex items-center text-xs font-bold"
        >
          <Heading2 className="w-4 h-4" />
        </button>

        <button
          type="button"
          onClick={() => exec('formatBlock', '<h3>')}
          title="Heading 3"
          className="p-1.5 rounded-lg text-gray-300 hover:text-white hover:bg-white/10 transition-colors flex items-center text-xs font-bold"
        >
          <Heading3 className="w-4 h-4" />
        </button>

        <button
          type="button"
          onClick={() => exec('formatBlock', '<p>')}
          title="Paragraph"
          className="px-2 py-1 rounded-lg text-gray-300 hover:text-white hover:bg-white/10 transition-colors text-xs font-mono"
        >
          P
        </button>

        <div className="h-4 w-px bg-white/15 mx-1" />

        <button
          type="button"
          onClick={() => exec('insertUnorderedList')}
          title="Bullet List"
          className="p-1.5 rounded-lg text-gray-300 hover:text-white hover:bg-white/10 transition-colors"
        >
          <List className="w-4 h-4" />
        </button>

        <button
          type="button"
          onClick={() => exec('insertOrderedList')}
          title="Numbered List"
          className="p-1.5 rounded-lg text-gray-300 hover:text-white hover:bg-white/10 transition-colors"
        >
          <ListOrdered className="w-4 h-4" />
        </button>

        <button
          type="button"
          onClick={() => exec('formatBlock', '<blockquote>')}
          title="Blockquote"
          className="p-1.5 rounded-lg text-gray-300 hover:text-white hover:bg-white/10 transition-colors"
        >
          <Quote className="w-4 h-4" />
        </button>

        <button
          type="button"
          onClick={() => exec('formatBlock', '<pre>')}
          title="Code Block"
          className="p-1.5 rounded-lg text-gray-300 hover:text-white hover:bg-white/10 transition-colors"
        >
          <Code className="w-4 h-4" />
        </button>

        <button
          type="button"
          onClick={handleLink}
          title="Insert Link"
          className="p-1.5 rounded-lg text-gray-300 hover:text-white hover:bg-white/10 transition-colors"
        >
          <LinkIcon className="w-4 h-4" />
        </button>

        <button
          type="button"
          onClick={() => exec('removeFormat')}
          title="Clear Formatting"
          className="p-1.5 rounded-lg text-gray-300 hover:text-white hover:bg-white/10 transition-colors"
        >
          <RemoveFormatting className="w-4 h-4" />
        </button>

        <div className="ml-auto flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setIsHtmlMode(!isHtmlMode)}
            className={`px-2.5 py-1 rounded-lg text-[11px] font-mono transition-colors flex items-center gap-1.5 ${
              isHtmlMode ? 'bg-primary text-white font-bold' : 'bg-white/5 text-gray-300 hover:text-white hover:bg-white/10'
            }`}
          >
            {isHtmlMode ? <Eye className="w-3.5 h-3.5" /> : <Code2 className="w-3.5 h-3.5" />}
            <span>{isHtmlMode ? 'Visual Editor' : 'HTML Code'}</span>
          </button>
        </div>
      </div>

      {/* Editor Content Area */}
      <div className="relative p-4 flex-1">
        {isHtmlMode ? (
          <textarea
            value={value || ''}
            onChange={(e) => onChange(e.target.value)}
            style={{ minHeight }}
            className="w-full h-full bg-[#050508] text-purple-300 font-mono text-xs sm:text-sm p-3 rounded-xl focus:outline-none focus:ring-1 focus:ring-primary border border-white/10 resize-y"
            placeholder="Edit raw HTML..."
          />
        ) : (
          <div
            ref={editorRef}
            contentEditable
            onInput={handleInput}
            onPaste={handlePaste}
            style={{ minHeight }}
            className="w-full h-full bg-transparent text-gray-200 text-sm sm:text-base leading-relaxed focus:outline-none prose prose-invert max-w-none focus:ring-0 empty:before:content-[attr(data-placeholder)] empty:before:text-gray-500 empty:before:pointer-events-none"
            data-placeholder={placeholder}
          />
        )}
      </div>

      <div className="px-4 py-2 border-t border-white/5 bg-[#0e0e13] text-[10px] sm:text-xs text-gray-400 font-mono flex items-center justify-between">
        <span>Rich WYSIWYG Editor • React 19 Native • Paste Formatted Text Supported</span>
        <span>{value ? `${value.replace(/<[^>]*>?/gm, '').length} characters` : '0 characters'}</span>
      </div>
    </div>
  );
}
