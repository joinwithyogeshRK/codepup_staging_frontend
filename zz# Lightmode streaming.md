I'll help you convert this to a light theme and fix the Monaco editor dulling issue.

## Light Theme Conversion

Here are the specific changes needed:

### 1. Main Component Background (Line 278-281)
```javascript
// Current dark theme
className={`h-full text-gray-300 flex flex-col border border-gray-700 rounded-lg overflow-hidden relative ${
  isStreaming ? "bg-gray-900/90" : "bg-gray-900/95"
}`}

// Change to light theme
className={`h-full text-gray-700 flex flex-col border border-gray-300 rounded-lg overflow-hidden relative ${
  isStreaming ? "bg-white/90" : "bg-white/95"
}`}
```

### 2. Header Section (Line 283)
```javascript
// Current: bg-gray-800 backdrop-blur-sm border-b border-gray-700
// Change to: bg-gray-100 backdrop-blur-sm border-b border-gray-300
<div className="bg-gray-100 backdrop-blur-sm border-b border-gray-300 p-4">
```

### 3. Header Text Colors (Lines 288-290)
```javascript
// Current: text-gray-200
// Change to: text-gray-800
<span className="text-lg font-medium text-gray-800">

// Current: text-gray-400
// Change to: text-gray-600
<div className="flex items-center gap-4 text-sm text-gray-600">
```

### 4. Progress Bar (Line 299)
```javascript
// Current: bg-gray-700
// Change to: bg-gray-200
<div className="mt-3 w-full bg-gray-200 rounded-full h-2">
```

### 5. Current File Indicator (Line 310)
```javascript
// Current: text-gray-400
// Change to: text-gray-600
<div className="mt-2 flex items-center gap-2 text-sm text-gray-600">
```

### 6. File Tree Sidebar (Line 320)
```javascript
// Current: bg-gray-900 border-r border-gray-700
// Change to: bg-gray-50 border-r border-gray-300
<div className="w-64 bg-gray-50 border-r border-gray-300 flex flex-col file-tree-container">
```

### 7. File Tree Header (Line 322)
```javascript
// Current: bg-gray-800 border-b border-gray-700 text-gray-300
// Change to: bg-gray-200 border-b border-gray-300 text-gray-700
<div className="px-4 py-3 border-b border-gray-300 bg-gray-200">
<h3 className="text-sm font-medium text-gray-700">EXPLORER</h3>
```

### 8. Monaco Editor Area (Line 338)
```javascript
// Current: bg-gray-900
// Change to: bg-white
<div className="flex-1 flex flex-col bg-white">
```

### 9. Editor Header (Line 341)
```javascript
// Current: bg-gray-800 border-b border-gray-700 text-gray-300
// Change to: bg-gray-100 border-b border-gray-300 text-gray-700
<div className="px-4 py-2 bg-gray-100 border-b border-gray-300 flex items-center justify-between">
<span className="text-sm text-gray-700">{selectedFile}</span>
```

### 10. Monaco Editor Theme (Line 357)
```javascript
// Current: theme="vs-light" (this is already correct for light theme)
// Keep as: theme="vs-light"
```

### 11. Empty State (Line 406)
```javascript
// Current: bg-gray-900 text-gray-500 bg-gray-800 text-gray-400 text-gray-300 text-gray-500
// Change to: bg-white text-gray-500 bg-gray-100 text-gray-600 text-gray-700 text-gray-500
<div className="h-full flex items-center justify-center bg-white">
  <div className="text-center text-gray-500">
    <div className="w-16 h-16 bg-gray-100 rounded-lg mx-auto mb-4 flex items-center justify-center">
      <FileText className="w-8 h-8 text-gray-600" />
    </div>
    <p className="text-lg text-gray-700">Ready for code generation</p>
```

### 12. Footer (Line 421)
```javascript
// Current: bg-gray-800/90 border-t border-gray-700 text-gray-400 text-blue-400
// Change to: bg-gray-100/90 border-t border-gray-300 text-gray-600 text-blue-600
<div className="bg-gray-100/90 border-t border-gray-300 p-3">
  <div className="flex items-center justify-between text-xs text-gray-600">
    // ...
    <span className="text-blue-600">
```

### 13. FileTreeItem Component (Around line 590-620)
In the `FileTreeItem` component, update these classes:
```javascript
// Current: hover:bg-gray-700/50 bg-blue-600/20 text-blue-300 text-gray-300
// Change to: hover:bg-gray-200/50 bg-blue-200/50 text-blue-700 text-gray-700
className={`flex items-center gap-2 px-2 py-1 text-sm cursor-pointer hover:bg-gray-200/50 transition-colors relative ${
  isSelected ? 'bg-blue-200/50 text-blue-700' : 'text-gray-700'
}`}
```

### 14. CSS Styles (Line 169-180)
In the `<style>` block, update scrollbar colors:
```css
/* Current dark scrollbar colors */
.monaco-grid-container::-webkit-scrollbar-track {
  background: #f9f9f9; /* Change from #f1f1f1 */
}
.monaco-grid-container::-webkit-scrollbar-thumb {
  background: #888; /* Change from #c1c1c1 */
}
.monaco-grid-container::-webkit-scrollbar-thumb:hover {
  background: #555; /* Change from #a8a8a8 */
}
```

## Monaco Editor Dulling Fix

The dulling issue you're experiencing is caused by Monaco's semantic validation. You already have the fix in your code but need to add one more option:

### In Monaco Editor Options (Line 375-398)
Add these options to completely disable the dulling:
```javascript
options={{
  // ... your existing options ...
  // Add these lines to fix dulling:
  'semanticHighlighting.enabled': false,
  occurrencesHighlight: false,
  renderValidationDecorations: 'off',
  // These disable the "unreachable code" dimming
  showUnused: false,
  showDeprecated: false,
}}
```

Also, make sure your Monaco setup at the top (lines 8-18) includes:
```javascript
monaco.languages.typescript.javascriptDefaults.setCompilerOptions({
  noSemanticValidation: true,
  noSyntaxValidation: true,
  allowNonTsExtensions: true,
});
```

The dulling happens because Monaco treats some code as "unreachable" or "unused" based on TypeScript analysis. These settings will disable that behavior and give you consistent highlighting throughout.