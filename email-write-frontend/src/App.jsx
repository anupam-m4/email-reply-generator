// import React, { useState } from "react";
// import axios from "axios";

// import {
//   Box,
//   Button,
//   CircularProgress,
//   Container,
//   FormControl,
//   InputLabel,
//   MenuItem,
//   Select,
//   stepButtonClasses,
//   TextField,
//   Typography,
// } from "@mui/material";

// const App = () => {
//   const [emailContent, setEmailContent] = useState("");
//   const [generatedReply, setGeneratedReply] = useState("");
//   const [tone, setTone] = useState("");
//   const [loading, setLoading] = useState(false);

//   const handleSubmit = async () => {
//     setLoading(true);
//     try {
//       const response = await axios.post(
//         "http://localhost:8080/api/email/generate",
//         {
//           emailContent,
//           tone,
//         }
//       );
//       setGeneratedReply(
//         typeof response.data === "string"
//           ? response.data
//           : JSON.stringify(response.data)
//       );
//     } catch (e) {
//     } finally {
//       setLoading(false);
//     }
//   };

//   return (
//     <Container maxWidth="md" sx={{ py: 4 }}>
//       <Typography variant="h3" component="h1" gutterBottom>
//         Email Reply Generator
//       </Typography>

//       <Box sx={{ mx: 3 }}>
//         <TextField
//           fullWidth
//           multiline
//           rows={6}
//           variant="outlined"
//           label="Original Email Content"
//           value={emailContent || ""}
//           onChange={(e) => setEmailContent(e.target.value)}
//           sx={{ mb: 2 }}
//         />

//         <FormControl fullWidth sx={{ mb: 2 }}>
//           <InputLabel>Tone (Optional)</InputLabel>
//           <Select
//             value={tone || ""}
//             label="Tone (Optional)"
//             onChange={(e) => setTone(e.target.value)}
//           >
//             <MenuItem value="">None</MenuItem>
//             <MenuItem value="Professional">Professional</MenuItem>
//             <MenuItem value="Casual">Casual</MenuItem>
//             {/* <MenuItem value="Casual">Casual</MenuItem> */}
//             <MenuItem value="Friendly">Friendly</MenuItem>
//           </Select>
//         </FormControl>

//         <Button
//           variant="contained"
//           disabled={!emailContent || loading}
//           onClick={handleSubmit}
//           sx={{ mb: 2 }}
//         >
//           {loading ? <CircularProgress size={24} /> : "Generate Reply"}
//         </Button>
//       </Box>

//       <Box sx={{ mx: 3 }}>
//         <TextField
//           fullWidth
//           multiline
//           rows={6}
//           variant="outlined"
//           value={generatedReply || ""}
//           inputProps={{ readOnly: true }}
//           sx={{ mb: 2 }}
//         />

//         <Button
//           variant="outlined"
//           // 1. Use writeText() instead of write()
//           // 2. Add asynchronous logic with try/catch for confirmation/error handling
//           onClick={async () => {
//             try {
//               await navigator.clipboard.writeText(generatedReply);
//               alert("Generated reply copied to clipboard!");
//             } catch (err) {
//               console.error("Failed to copy text: ", err);
//               alert(
//                 "Failed to copy text. Please ensure you have granted clipboard permissions."
//               );
//             }
//           }}
//           // The button should only be active if there is text to copy
//           disabled={!generatedReply}
//         >
//           Copy to Clipboard
//         </Button>
//       </Box>
//     </Container>
//   );
// };

// export default App;






import React, { useState } from "react";
import axios from "axios";

import {
  Box,
  Button,
  CircularProgress,
  Container,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  TextField,
  Typography,
  Snackbar, // Import Snackbar
} from "@mui/material";

// Import Alert component (or use a standalone one)
import MuiAlert from '@mui/material/Alert'; 

// Custom Alert component for use in Snackbar
const Alert = React.forwardRef(function Alert(props, ref) {
  return <MuiAlert elevation={6} ref={ref} variant="filled" {...props} />;
});

const App = () => {
  const [emailContent, setEmailContent] = useState("");
  const [generatedReply, setGeneratedReply] = useState("");
  const [tone, setTone] = useState("");
  const [loading, setLoading] = useState(false);
  
  // State for Snackbar notification
  const [openSnackbar, setOpenSnackbar] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState("");
  const [snackbarSeverity, setSnackbarSeverity] = useState("success"); // success or error

  const handleSubmit = async () => {
    setLoading(true);
    setGeneratedReply(""); // Clear previous reply on new submission
    try {
      const response = await axios.post(
        "http://localhost:8080/api/email/generate",
        {
          emailContent,
          tone,
        }
      );
      // Ensure we always deal with a string response
      setGeneratedReply(
        typeof response.data === "string"
          ? response.data
          : JSON.stringify(response.data)
      );
    } catch (e) {
      console.error("API Call Failed:", e);
      setGeneratedReply("Error: Could not generate reply. Check console for details.");
      setSnackbarMessage("Error generating reply. Please check server status.");
      setSnackbarSeverity("error");
      setOpenSnackbar(true);
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = async () => {
    if (generatedReply) {
      try {
        await navigator.clipboard.writeText(generatedReply);
        // Show success notification
        setSnackbarMessage("Copied to clipboard!");
        setSnackbarSeverity("success");
        setOpenSnackbar(true);
      } catch (err) {
        console.error("Failed to copy text: ", err);
        // Show error notification
        setSnackbarMessage("Failed to copy text. Check permissions.");
        setSnackbarSeverity("error");
        setOpenSnackbar(true);
      }
    }
  };
  
  // Handler for closing the Snackbar
  const handleCloseSnackbar = (event, reason) => {
    if (reason === 'clickaway') {
      return;
    }
    setOpenSnackbar(false);
  };

  return (
    <Container maxWidth="md" sx={{ py: 4 }}>
      <Typography variant="h3" component="h1" gutterBottom>
        Email Reply Generator
      </Typography>

      <Box sx={{ mx: 3 }}>
        {/* Original Email Content Field */}
        <TextField
          fullWidth
          multiline
          rows={6}
          variant="outlined"
          label="Original Email Content"
          value={emailContent}
          onChange={(e) => setEmailContent(e.target.value)}
          sx={{ mb: 2 }}
        />

        {/* Tone Selection */}
        <FormControl fullWidth sx={{ mb: 2 }}>
          <InputLabel>Tone (Optional)</InputLabel>
          <Select
            value={tone}
            label="Tone (Optional)"
            onChange={(e) => setTone(e.target.value)}
          >
            <MenuItem value="">None</MenuItem>
            <MenuItem value="Professional">Professional</MenuItem>
            <MenuItem value="Casual">Casual</MenuItem>
            <MenuItem value="Friendly">Friendly</MenuItem>
          </Select>
        </FormControl>

        {/* Generate Button */}
        <Button
          variant="contained"
          disabled={!emailContent || loading}
          onClick={handleSubmit}
          sx={{ mb: 2 }}
        >
          {loading ? <CircularProgress size={24} color="inherit" /> : "Generate Reply"}
        </Button>
      </Box>

      <Box sx={{ mx: 3 }}>
        {/* Generated Reply Field */}
        <TextField
          fullWidth
          multiline
          rows={6}
          variant="outlined"
          label="Generated Reply"
          value={generatedReply}
          inputProps={{ readOnly: true }}
          sx={{ mb: 2 }}
        />

        {/* Copy Button */}
        <Button
          variant="outlined"
          onClick={handleCopy} 
          disabled={!generatedReply}
        >
          Copy to Clipboard
        </Button>
      </Box>
      
      {/* 🥳 Snackbar for User Feedback */}
      <Snackbar 
        open={openSnackbar} 
        autoHideDuration={2000} 
        onClose={handleCloseSnackbar}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }} // Position it in the bottom left
      >
        <Alert onClose={handleCloseSnackbar} severity={snackbarSeverity} sx={{ width: '100%' }}>
          {snackbarMessage}
        </Alert>
      </Snackbar>
    </Container>
  );
};

export default App;