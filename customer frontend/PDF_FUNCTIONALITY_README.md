# PDF Preview and Download Functionality

## Overview
This document describes the PDF preview and download functionality that has been added to the Invoice Details page in the customer portal.

## Features Added

### 1. PDF Preview
- **Modal Preview**: Click the "Preview" button next to any invoice to open a modal with the PDF preview
- **Responsive Design**: The preview modal adapts to different screen sizes
- **Loading States**: Shows loading spinner while fetching PDF data
- **Error Handling**: Displays error messages if PDF loading fails

### 2. PDF Download
- **Direct Download**: Click the "Download" button to download the PDF file directly
- **Automatic Naming**: Files are automatically named as `invoice-{invoiceNumber}.pdf`
- **Base64 Processing**: Converts base64 PDF data to downloadable blob

### 3. UI Enhancements
- **Action Buttons**: Added Preview (👁️) and Download (📥) buttons to each invoice row
- **Loading Indicators**: Mini spinners show when PDF operations are in progress
- **Hover Effects**: Buttons have smooth hover animations
- **Responsive Layout**: Buttons adapt to mobile screens

## Technical Implementation

### Backend Integration
The functionality connects to your existing `/custinvoiceform` endpoint:
```javascript
app.post("/custinvoiceform", (req, res) => {
    const { username } = req.body;
    // ... SOAP request to SAP system
    // Returns: { Envelope: { Body: { ZFM_CUST_INVOICE_SWAResponse: { P_PDF: "base64data" } } } }
});
```

### Frontend Components

#### 1. SafePipe (`src/app/shared/safe.pipe.ts`)
- Sanitizes URLs for PDF iframe display
- Prevents XSS attacks when displaying PDF content

#### 2. Invoice Details Component Updates
- Added PDF-related properties and methods
- Integrated with existing invoice data fetching
- Handles base64 to blob conversion for downloads

#### 3. Enhanced UI Template
- Added action buttons to invoice table
- Implemented modal overlay for PDF preview
- Added responsive design for mobile devices

## Usage

### For Users
1. Navigate to the Invoice Details page
2. Find the invoice you want to view/download
3. Click "Preview" to view the PDF in a modal
4. Click "Download" to save the PDF to your device
5. Use the modal's download button to download while previewing

### For Developers
The implementation uses standard Angular patterns:
- HTTP POST requests to fetch PDF data
- Base64 to Blob conversion for downloads
- Angular's DomSanitizer for safe URL handling
- Responsive CSS with SCSS

## Error Handling
- Network errors are caught and displayed to users
- Invalid PDF data shows appropriate error messages
- Loading states prevent multiple simultaneous requests
- Graceful fallbacks for missing data

## Browser Compatibility
- Modern browsers with PDF viewer support
- Mobile browsers with download capabilities
- Fallback handling for unsupported browsers

## Security Considerations
- URLs are sanitized using Angular's DomSanitizer
- Base64 data is validated before processing
- No sensitive data is exposed in client-side code
- CORS headers should be properly configured on the backend

## Future Enhancements
- PDF zoom controls in preview modal
- Print functionality from preview
- Batch download multiple invoices
- PDF search functionality
- Custom PDF viewer with annotations 