import { useNavigate } from "react-router-dom";
import { ComplaintForm } from "@/components/complaints/ComplaintForm";

export function AddComplaint() {
  const navigate = useNavigate();
  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-2xl font-bold text-slate-900">Report a Public Issue</h2>
        <p className="text-sm text-muted-foreground">Pin the exact map location and upload photos so city engineers can respond fast.</p>
      </div>
      <ComplaintForm onSuccess={(complaintId) => navigate(`/citizen/track?id=${encodeURIComponent(complaintId)}`)} />
    </div>
  );
}
