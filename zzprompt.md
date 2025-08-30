```typescript
          {/* File Upload Inputs */}
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleImageSelect}
            accept="image/jpeg,image/png,image/gif,image/webp,image/svg+xml,image/ico,image/x-icon,image/vnd.microsoft.icon,image/bmp,image/tiff"
            multiple
            className="hidden"
          />
          <input
            type="file"
            ref={assetInputRef}
            onChange={handleAssetSelect}
            accept="image/*,application/pdf,text/plain,application/json,audio/*,video/*,font/*,text/css,application/javascript,application/zip"
            multiple
            className="hidden"
          />

           {/* Refactored Chat Input Bar - Lovable Style */}
           <div className="chat-input-container">
             {/* Part 1: Input Field (Full Width) */}
             <div className="chat-input-field-section">
               <textarea
                 className="chat-textarea"
                 value={prompt}
                 onChange={handlePromptChange}
                 onKeyPress={handleKeyPress}
                 onPaste={handlePaste}
                 onInput={(e) => {
                   // Auto-resize textarea
                   const textarea = e.target as HTMLTextAreaElement;
                   textarea.style.height = 'auto';
                   textarea.style.height = Math.min(textarea.scrollHeight, 12 * 16) + 'px'; // 12rem max height
                 }}
                 placeholder={
                   isServerHealthy === false
                     ? "Server offline..."
                     : isWorkflowActive || isStreamingGeneration
                     ? "Workflow in progress..."
                     : isModifying || isStreamingModification
                     ? "Modification in progress..."
                     : isDeploying
                     ? "Deployment in progress..."
                     : "Ask Codepup..."
                 }
                 disabled={
                   isLoading ||
                   projectStatus === "loading" ||
                   projectStatus === "fetching" ||
                   isStreamingResponse ||
                   isStreamingGeneration ||
                   isWorkflowActive ||
                   isNavigating ||
                   isServerHealthy === false ||
                   isModifying ||
                   isStreamingModification ||
                   isDeploying
                 }
                 maxLength={1000}
               />
             </div>

             {/* Part 2: Action Buttons (Separate Line) */}
             <div className="chat-input-buttons-section">
               {/* Left: Upload Button */}
               <div className="chat-buttons" data-upload-menu>
                 <div className="relative">
                   <button
                     onClick={toggleUploadMenu}
                     disabled={
                       isLoading ||
                       projectStatus === "loading" ||
                       projectStatus === "fetching" ||
                       isStreamingResponse ||
                       isStreamingGeneration ||
                       isWorkflowActive ||
                       isNavigating ||
                       isServerHealthy === false ||
                       isModifying ||
                       isStreamingModification ||
                       isDeploying
                     }
                     className="chat-button"
                     title="Add files"
                   >
                     <Plus className="w-4 h-4" />
                   </button>

                   {/* Dropdown Menu */}
                   {showUploadMenu && (
                     <div className="absolute bottom-full left-0 mb-2 dropdown py-1 min-w-[140px] animate-in fade-in-0 zoom-in-95 duration-200 origin-bottom-left">
                       {/* Clipboard Image Header */}
                       {clipboardImage && (
                         <div className="px-3 py-2 border-b animate-in fade-in-0 slide-in-from-top-2 duration-200">
                           <div className="text-xs text-muted mb-2">📋 Clipboard Image Detected</div>
                           <div className="flex items-center gap-2 mb-2">
                             <img
                               src={URL.createObjectURL(clipboardImage)}
                               alt="Clipboard"
                               className="w-8 h-8 object-cover rounded border border-strong"
                             />
                             <span className="text-xs text-body truncate">{clipboardImage.name}</span>
                           </div>
                           <div className="text-xs text-muted">Select category to add:</div>
                         </div>
                       )}
                       
                       <button
                         onClick={() => {
                           console.log('🖼️ Images button clicked, clipboardImage:', clipboardImage);
                           if (clipboardImage) {
                             // Add clipboard image to images (replace existing selection)
                             console.log('🖼️ Adding clipboard image to selectedImages');
                             setSelectedImages([clipboardImage]); // Only one image allowed
                             // Switch to images mode to show the preview
                             selectUploadMode('images', true); // Skip clearing to keep the image
                             setClipboardImage(null); // Clear clipboard image
                             setShowUploadMenu(false);
                             setClipboardSelectedOption('images');
                             console.log('🖼️ Clipboard image added to Images category');
                           } else {
                             // Regular file upload
                             console.log('🖼️ Regular file upload for Images');
                             selectUploadMode('images');
                             fileInputRef.current?.click();
                           }
                         }}
                         onMouseEnter={() => {
                           if (clipboardImage) {
                             setHoveredOption('images');
                             setClipboardSelectedOption('images');
                           }
                         }}
                         onMouseLeave={() => {
                           setHoveredOption(null);
                         }}
                         className={`menu-item transition-all duration-150 ${
                           clipboardImage && (clipboardSelectedOption === 'images' || hoveredOption === 'images')
                             ? 'bg-primary-subtle border-primary text-primary'
                             : hoveredOption === 'images'
                             ? 'bg-slate-50 text-slate-900'
                             : 'hover:bg-slate-50 hover:text-slate-900'
                         }`}
                       >
                         🖼️ <span>Images</span>
                         {clipboardImage && <span className="text-xs text-primary-weak">(Add clipboard)</span>}
                       </button>
                       <button
                         onClick={() => {
                           console.log('📁 Assets button clicked, clipboardImage:', clipboardImage);
                           if (clipboardImage) {
                             // Add clipboard image to assets (replace existing selection)
                             console.log('📁 Adding clipboard image to selectedAssets');
                             setSelectedAssets([clipboardImage]); // Only one asset allowed
                             // Switch to assets mode to show the preview
                             selectUploadMode('assets', true); // Skip clearing to keep the asset
                             setClipboardImage(null); // Clear clipboard image
                             setShowUploadMenu(false);
                             setClipboardSelectedOption('assets');
                             console.log('📁 Clipboard image added to Assets category');
                           } else {
                             // Regular file upload
                             console.log('📁 Regular file upload for Assets');
                             selectUploadMode('assets');
                             assetInputRef.current?.click();
                           }
                         }}
                         onMouseEnter={() => {
                           if (clipboardImage) {
                             setHoveredOption('assets');
                             setClipboardSelectedOption('assets');
                           }
                         }}
                         onMouseLeave={() => {
                           setHoveredOption(null);
                         }}
                         className={`menu-item transition-all duration-150 ${
                           clipboardImage && (clipboardSelectedOption === 'assets' || hoveredOption === 'assets')
                             ? 'bg-primary-subtle border-primary text-primary'
                             : hoveredOption === 'assets'
                             ? 'bg-slate-50 text-slate-900'
                             : 'hover:bg-slate-50 hover:text-slate-900'
                         }`}
                       >
                         📁 <span>Assets</span>
                         {clipboardImage && <span className="text-xs text-primary-weak">(Add clipboard)</span>}
                       </button>
                     </div>
                   )}
                 </div>
               </div>

               {/* Right: Send/Stop Button */}
               <div className="chat-buttons">
                 <button
                   onClick={() => {
                     // Only handleSubmit if idle + ready
                     if (
                       prompt.trim() &&
                       !isLoading &&
                       !isWorkflowActive &&
                       !isModifying &&
                       !isStreamingResponse &&
                       !isStreamingGeneration &&
                       !isStreamingModification
                     ) {
                       handleSubmit();
                     }
                     // Only stopWorkflow if streaming
                     else if (
                       isStreamingResponse ||
                       isStreamingGeneration ||
                       isStreamingModification
                     ) {
                       stopWorkflow();
                     }
                     // Else: Do nothing (button is disabled)
                   }}
                   disabled={
                     // Disable if:
                     // - No prompt when idle
                     // - Running but NOT streaming (user can't click)
                     // - Stopping (after user clicked, but process not yet stopped)
                     !(
                       prompt.trim() &&
                       !isLoading &&
                       !isWorkflowActive &&
                       !isModifying &&
                       !isStreamingResponse &&
                       !isStreamingGeneration &&
                       !isStreamingModification
                     ) &&
                     !(
                       isStreamingResponse ||
                       isStreamingGeneration ||
                       isStreamingModification
                     ) &&
                     hasUserStopped
                   }
                   className={`chat-button ${
                     isStreamingResponse || isStreamingGeneration || isStreamingModification
                       ? "chat-button-stop"
                       : prompt.trim() && !isLoading && !isWorkflowActive && !isModifying
                       ? "chat-button-primary"
                       : ""
                   }`}
                   title={
                     isStreamingResponse || isStreamingGeneration || isStreamingModification
                       ? "Stop process"
                       : "Send message"
                   }
                 >
                   {/* Spinner visible ONLY if process is running but NOT streaming */}
                   {(isLoading || isWorkflowActive || isModifying) &&
                   !(
                     isStreamingResponse ||
                     isStreamingGeneration ||
                     isStreamingModification
                   ) ? (
                     <Loader2 className="w-4 h-4 animate-spin" />
                   ) : isStreamingResponse || isStreamingGeneration || isStreamingModification ? (
                     <span className="w-3 h-3 bg-white rounded-sm" />
                   ) : (
                     <Send className="w-4 h-4" />
                   )}
                 </button>
               </div>
             </div>

             {/* Part 3: Status and Instructions (Bottom Section) */}
             <div className="chat-input-bottom-section">
               <span>
                 {isServerHealthy === false
                   ? "Server offline - check connection"
                   : isWorkflowActive || isStreamingGeneration
                   ? "Complete workflow in progress..."
                   : isDeploying
                   ? "Deployment in progress..."
                   : uploadMode === "images"
                   ? "Images mode • Enter to send, Shift+Enter for new line"
                   : "Assets mode • Enter to send, Shift+Enter for new line"}
               </span>
               <span>{prompt.length}/1000</span>
             </div>
           </div>
```

```css
/* ==========================================
   Chat Input Bar Styles (Lovable Design)
   ========================================== */

.chat-input-container {
  display: flex;
  flex-direction: column;
  border: 1px solid #e5e7eb;
  border-radius: 0.75rem;
  background: #fff;
  box-shadow: 0 1px 3px rgba(0,0,0,0.05);
  margin-top: 0.5rem;
  position: relative;
}

.chat-input-field-section {
  padding: 0.25rem 0.75rem 0.125rem 0.75rem;
}

.chat-input-buttons-section {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0.5rem 0.75rem;
  /* border-top: 1px solid #f3f4f6; */
}

.chat-input-bottom-section {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0.5rem 0.75rem;
  border-top: 1px solid #f3f4f6;
  background: #fafafa;
  font-size: 0.75rem;
  color: #6b7280;
}

.chat-textarea {
  width: 100%;
  resize: none;
  overflow-y: auto;
  max-height: 12rem;
  min-height: 1.5rem;
  line-height: 1.5rem;
  border: none;
  outline: none;
  padding: 0.25rem 0.5rem;
  background: transparent;
  font-family: inherit;
  font-size: 0.875rem;
  color: #374151;
  box-sizing: border-box;
  transition: height 0.1s ease;
}

.chat-textarea::placeholder {
  color: #9ca3af;
}

.chat-textarea:disabled {
  color: #9ca3af;
  cursor: not-allowed;
}

.chat-buttons {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  flex-shrink: 0;
}

.chat-button {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 2rem;
  height: 2rem;
  border-radius: 0.5rem;
  border: 1px solid #d1d5db;
  background: #fff;
  color: #6b7280;
  transition: all 0.2s ease;
  cursor: pointer;
  flex-shrink: 0;
}

.chat-button:hover:not(:disabled) {
  background: #f9fafb;
  border-color: #9ca3af;
  color: #374151;
}

.chat-button:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.chat-button-primary {
  background: #3b82f6;
  border-color: #3b82f6;
  color: #fff;
}

.chat-button-primary:hover:not(:disabled) {
  background: #2563eb;
  border-color: #2563eb;
}

.chat-button-stop {
  background: #ef4444;
  border-color: #ef4444;
  color: #fff;
}

.chat-button-stop:hover:not(:disabled) {
  background: #dc2626;
  border-color: #dc2626;
}

/* Responsive adjustments */
@media (max-width: 640px) {
  .chat-input-field-section {
    padding: 0.5rem 0.5rem 0.375rem 0.5rem;
  }
  
  .chat-input-buttons-section {
    padding: 0.375rem 0.5rem;
  }
  
  .chat-textarea {
    min-height: 2.25rem;
    padding: 0.375rem 0.5rem;
    font-size: 0.8125rem;
  }
  
  .chat-button {
    width: 1.75rem;
    height: 1.75rem;
  }
  
  .chat-buttons {
    gap: 0.375rem;
  }
}

/* Max width for large screens */
@media (min-width: 1024px) {
  .chat-input-container {
    max-width: 800px;
    margin-left: auto;
    margin-right: auto;
  }
}

```
Prompt:
There is gap after "Ask Codepup..." and buttons (+ button and send/stop button).
When user types, the text-area actually consumes 2 lines then goes vertically upward.
Shouldn't it be - consume first line, then for first line then go upwards onward from second line. The area itself is big enough to fit 2 lines. Maybe 2.5 lines.
I want the line to be decreased to one line. Tried decreasing padding and margin along y axis. Didn't work