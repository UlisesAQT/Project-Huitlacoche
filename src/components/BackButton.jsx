import { useNavigate, useLocation } from "react-router-dom";

// Reusable back button: any page can drop in <BackButton />.
// It goes back one page like the browser does, so a ?category= filter is kept.
const BackButton = ({ fallback = "/" }) => {
  const navigate = useNavigate();
  const location = useLocation();

  const handleBack = () => {
    // key is "default" when this is the first page the app loaded (bookmark/pasted link).
    // there's no app page to go back to, so go to the fallback instead of leaving the site
    if (location.key === "default") {
      navigate(fallback);
      return;
    }
    navigate(-1);
  };

  return (
    <button className="backBtn" onClick={handleBack} aria-label="Go back">
      <i className="bi bi-arrow-left"></i>
    </button>
  );
};
export default BackButton;
