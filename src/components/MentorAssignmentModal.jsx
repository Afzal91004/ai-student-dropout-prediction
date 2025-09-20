// Mentor Assignment Component
import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Users, UserPlus, Shuffle, CheckCircle } from "lucide-react";
import Modal from "../components/Modal";
import Button from "../components/Button";
import Input from "../components/Input";
import Badge from "../components/Badge";
import { mentorsAPI, studentsAPI } from "../services/api";
import toast from "react-hot-toast";

const MentorAssignmentModal = ({ isOpen, onClose, student }) => {
  const [selectedMentor, setSelectedMentor] = useState(null);
  const queryClient = useQueryClient();

  // Fetch available mentors
  const { data: mentorsData, isLoading } = useQuery({
    queryKey: ["mentors"],
    queryFn: () => mentorsAPI.getAll(),
    enabled: isOpen,
  });

  const mentors = mentorsData?.data?.mentors || [];

  // Assignment mutation
  const assignMentorMutation = useMutation({
    mutationFn: ({ studentId, mentorId }) =>
      studentsAPI.assignMentor(studentId, mentorId),
    onSuccess: () => {
      queryClient.invalidateQueries(["students"]);
      queryClient.invalidateQueries(["mentors"]);
      toast.success("Mentor assigned successfully!");
      onClose();
    },
    onError: (error) => {
      toast.error(error.response?.data?.error || "Failed to assign mentor");
    },
  });

  const handleAssignment = () => {
    if (!selectedMentor) {
      toast.error("Please select a mentor");
      return;
    }

    assignMentorMutation.mutate({
      studentId: student.id,
      mentorId: selectedMentor.id,
    });
  };

  // Get workload status
  const getWorkloadStatus = (studentCount) => {
    if (studentCount > 40) return { label: "High", variant: "destructive" };
    if (studentCount > 25) return { label: "Medium", variant: "warning" };
    return { label: "Low", variant: "success" };
  };

  // Recommend mentors based on criteria
  const getRecommendedMentors = () => {
    return mentors
      .filter(
        (mentor) =>
          // Same department preference
          mentor.department === student.department ||
          // Low workload
          mentor.student_count < 30
      )
      .sort((a, b) => {
        // Priority: Same dept + low workload
        const aScore =
          (a.department === student.department ? 10 : 0) +
          (50 - a.student_count);
        const bScore =
          (b.department === student.department ? 10 : 0) +
          (50 - b.student_count);
        return bScore - aScore;
      });
  };

  const recommendedMentors = getRecommendedMentors();

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`Assign Mentor to ${student?.name}`}
      size="lg"
    >
      <div className="space-y-6">
        {/* Student Info */}
        <div className="p-4 bg-gray-50 rounded-lg">
          <h3 className="font-medium text-gray-900">{student?.name}</h3>
          <p className="text-sm text-gray-600">
            {student?.id} • {student?.department} • {student?.year} Year
          </p>
          {student?.mentor_name && (
            <p className="text-sm text-blue-600 mt-1">
              Current Mentor: {student.mentor_name}
            </p>
          )}
        </div>

        {/* Auto Assignment Option */}
        <div className="flex justify-between items-center p-4 border border-blue-200 rounded-lg bg-blue-50">
          <div>
            <h4 className="font-medium text-blue-900">Smart Assignment</h4>
            <p className="text-sm text-blue-700">
              Automatically assign based on department and workload
            </p>
          </div>
          <Button
            variant="outline"
            onClick={() => {
              const recommended = recommendedMentors[0];
              if (recommended) {
                setSelectedMentor(recommended);
                toast.success(`Recommended: ${recommended.name}`);
              }
            }}
            className="flex items-center space-x-2"
          >
            <Shuffle className="w-4 h-4" />
            <span>Auto Select</span>
          </Button>
        </div>

        {/* Recommended Mentors */}
        {recommendedMentors.length > 0 && (
          <div>
            <h4 className="font-medium text-gray-900 mb-3">
              Recommended Mentors
            </h4>
            <div className="space-y-2">
              {recommendedMentors.slice(0, 3).map((mentor) => {
                const workload = getWorkloadStatus(mentor.student_count);
                const isSelected = selectedMentor?.id === mentor.id;

                return (
                  <div
                    key={mentor.id}
                    onClick={() => setSelectedMentor(mentor)}
                    className={`p-3 border rounded-lg cursor-pointer transition-colors ${
                      isSelected
                        ? "border-blue-500 bg-blue-50"
                        : "border-gray-200 hover:bg-gray-50"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                          <span className="text-sm font-medium text-blue-600">
                            {mentor.name.charAt(0)}
                          </span>
                        </div>
                        <div>
                          <h5 className="font-medium text-gray-900">
                            {mentor.name}
                          </h5>
                          <p className="text-sm text-gray-600">
                            {mentor.department}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-3">
                        <div className="text-center">
                          <div className="text-sm font-medium text-gray-900">
                            {mentor.student_count}
                          </div>
                          <div className="text-xs text-gray-500">Students</div>
                        </div>
                        <Badge variant={workload.variant}>
                          {workload.label}
                        </Badge>
                        {isSelected && (
                          <CheckCircle className="w-5 h-5 text-blue-600" />
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* All Mentors */}
        <div>
          <h4 className="font-medium text-gray-900 mb-3">All Mentors</h4>
          <div className="max-h-64 overflow-y-auto space-y-2">
            {mentors.map((mentor) => {
              const workload = getWorkloadStatus(mentor.student_count);
              const isSelected = selectedMentor?.id === mentor.id;
              const isRecommended = recommendedMentors
                .slice(0, 3)
                .some((r) => r.id === mentor.id);

              return (
                <div
                  key={mentor.id}
                  onClick={() => setSelectedMentor(mentor)}
                  className={`p-3 border rounded-lg cursor-pointer transition-colors ${
                    isSelected
                      ? "border-blue-500 bg-blue-50"
                      : "border-gray-200 hover:bg-gray-50"
                  } ${isRecommended ? "ring-1 ring-green-200" : ""}`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center">
                        <span className="text-sm font-medium text-gray-600">
                          {mentor.name.charAt(0)}
                        </span>
                      </div>
                      <div>
                        <h5 className="font-medium text-gray-900">
                          {mentor.name}
                          {isRecommended && (
                            <span className="ml-2 text-xs text-green-600 font-medium">
                              ⭐ Recommended
                            </span>
                          )}
                        </h5>
                        <p className="text-sm text-gray-600">
                          {mentor.department} • {mentor.email}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-3">
                      <div className="text-center">
                        <div className="text-sm font-medium text-gray-900">
                          {mentor.student_count}
                        </div>
                        <div className="text-xs text-gray-500">Students</div>
                      </div>
                      <Badge variant={workload.variant}>{workload.label}</Badge>
                      {isSelected && (
                        <CheckCircle className="w-5 h-5 text-blue-600" />
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Assignment Actions */}
        <div className="flex justify-end space-x-3 pt-4 border-t">
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button
            onClick={handleAssignment}
            loading={assignMentorMutation.isLoading}
            disabled={!selectedMentor}
            className="flex items-center space-x-2"
          >
            <UserPlus className="w-4 h-4" />
            <span>Assign Mentor</span>
          </Button>
        </div>
      </div>
    </Modal>
  );
};

export default MentorAssignmentModal;
