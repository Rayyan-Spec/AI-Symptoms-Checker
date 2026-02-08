
import React, { useState } from 'react';

interface FeedbackFormProps {
  onBack: () => void;
}

const FeedbackForm: React.FC<FeedbackFormProps> = ({ onBack }) => {
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState('');
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (rating === 0) {
      alert("Please select a rating before submitting.");
      return;
    }
    
    setIsSubmitting(true);
    // Simulate API call to save feedback
    setTimeout(() => {
      setIsSubmitting(false);
      setIsSubmitted(true);
    }, 1200);
  };

  if (isSubmitted) {
    return (
      <div className="max-w-xl mx-auto bg-white rounded-3xl shadow-xl p-10 text-center animate-scale-in">
        <div className="w-20 h-20 bg-emerald-50 text-emerald-500 rounded-full flex items-center justify-center mx-auto mb-6 text-3xl">
          <i className="fas fa-check-circle"></i>
        </div>
        <h2 className="text-2xl font-bold text-slate-900 mb-4">Thank You for Your Feedback!</h2>
        <p className="text-slate-600 mb-8">
          Your insights are invaluable. We use your ratings and comments to fix errors, improve accuracy, and provide a better experience for everyone.
        </p>
        <button 
          onClick={onBack}
          className="px-8 py-3 bg-blue-600 text-white font-bold rounded-full hover:bg-blue-700 transition-all shadow-lg shadow-blue-100"
        >
          Return to Home
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-xl mx-auto bg-white rounded-3xl shadow-xl overflow-hidden animate-slide-up border border-slate-100">
      <div className="bg-slate-900 p-8 text-white">
        <h2 className="text-2xl font-bold">Help Us Improve</h2>
        <p className="text-slate-400 mt-2 text-sm leading-relaxed">
          Spotted a mistake? Have an idea for a new feature? Tell us about your experience so we can update and refine our medical algorithms.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="p-8 space-y-8">
        <div>
          <label className="block text-sm font-bold text-slate-700 mb-4 text-center">
            How would you rate the accuracy and helpfulness?
          </label>
          <div className="flex justify-center space-x-3">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                type="button"
                className="text-3xl transition-all hover:scale-125 transform"
                onMouseEnter={() => setHoverRating(star)}
                onMouseLeave={() => setHoverRating(0)}
                onClick={() => setRating(star)}
              >
                <i 
                  className={`fa-star ${
                    star <= (hoverRating || rating) ? 'fas text-amber-400' : 'far text-slate-300'
                  }`}
                ></i>
              </button>
            ))}
          </div>
          {rating > 0 && (
            <p className="text-center mt-3 text-xs font-bold text-amber-600 uppercase tracking-widest">
              {rating === 1 && "Poor"}
              {rating === 2 && "Fair"}
              {rating === 3 && "Good"}
              {rating === 4 && "Very Good"}
              {rating === 5 && "Excellent"}
            </p>
          )}
        </div>

        <div>
          <label className="block text-sm font-bold text-slate-700 mb-2">
            Your Feedback <span className="text-slate-400 font-normal">(optional)</span>
          </label>
          <textarea
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="Describe any errors you encountered, suggestions for improvement, or details about your experience..."
            className="w-full h-40 px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-blue-500 transition-all outline-none resize-none text-sm leading-relaxed"
          ></textarea>
        </div>

        <div className="flex flex-col gap-3">
          <button
            type="submit"
            disabled={isSubmitting || rating === 0}
            className={`w-full py-4 text-white font-bold rounded-2xl transition-all shadow-lg ${
              isSubmitting || rating === 0 
              ? 'bg-slate-300 cursor-not-allowed shadow-none' 
              : 'bg-blue-600 hover:bg-blue-700 shadow-blue-100 active:scale-95'
            }`}
          >
            {isSubmitting ? (
              <span className="flex items-center justify-center">
                <i className="fas fa-spinner fa-spin mr-2"></i>
                Processing...
              </span>
            ) : "Send Feedback"}
          </button>
          
          <button 
            type="button"
            onClick={onBack}
            className="w-full py-3 text-slate-500 font-semibold hover:text-slate-700 transition-colors text-sm"
          >
            Cancel and Return
          </button>
        </div>

        <p className="text-[10px] text-slate-400 text-center leading-tight px-4">
          By submitting feedback, you help us make HealthSentry AI more accurate for everyone. 
          Your comments are strictly used for application refinement and technical updates.
        </p>
      </form>
    </div>
  );
};

export default FeedbackForm;
