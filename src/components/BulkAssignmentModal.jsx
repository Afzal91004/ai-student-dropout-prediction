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

// Bulk Assignment Component
const BulkAssignmentModal = ({ isOpen, onClose, students }) => {
  const [assignments, setAssignments] = useState({});
  const queryClient = useQueryClient();

  const { data: mentorsData } = useQuery({
    queryKey: ["mentors"],
    queryFn: () => mentorsAPI.getAll(),
    enabled: isOpen,
  });

  const mentors = mentorsData?.data?.mentors || [];

  const bulkAssignMutation = useMutation({
    mutationFn: (assignmentData) =>
      studentsAPI.bulkAssignMentors(assignmentData),
    onSuccess: () => {
      queryClient.invalidateQueries(["students"]);
      queryClient.invalidateQueries(["mentors"]);
      toast.success("Bulk assignment completed!");
      onClose();
    },
    onError: (error) => {
      toast.error("Failed to complete bulk assignment");
    },
  });

  const handleBulkAssign = () => {
    const assignmentArray = Object.entries(assignments).map(
      ([studentId, mentorId]) => ({
        student_id: studentId,
        mentor_id: mentorId,
      })
    );

    if (assignmentArray.length === 0) {
      toast.error("Please assign at least one mentor");
      return;
    }

    bulkAssignMutation.mutate(assignmentArray);
  };

  const autoAssignAll = () => {
    const newAssignments = {};

    students.forEach((student) => {
      // Find best mentor based on department and workload
      const bestMentor = mentors
        .filter((m) => m.student_count < 40) // Don't overload
        .sort((a, b) => {
          const aScore =
            (a.department === student.department ? 10 : 0) +
            (50 - a.student_count);
          const bScore =
            (b.department === student.department ? 10 : 0) +
            (50 - b.student_count);
          return bScore - aScore;
        })[0];

      if (bestMentor) {
        newAssignments[student.id] = bestMentor.id;
      }
    });

    setAssignments(newAssignments);
    toast.success("Auto-assignment completed!");
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`Bulk Assign Mentors (${students.length} students)`}
      size="xl"
    >
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <p className="text-gray-600">
            Assign mentors to multiple students at once
          </p>
          <Button
            variant="outline"
            onClick={autoAssignAll}
            className="flex items-center space-x-2"
          >
            <Shuffle className="w-4 h-4" />
            <span>Auto Assign All</span>
          </Button>
        </div>

        <div className="max-h-96 overflow-y-auto space-y-3">
          {students.map((student) => (
            <div
              key={student.id}
              className="flex items-center justify-between p-3 border rounded-lg"
            >
              <div>
                <h4 className="font-medium text-gray-900">{student.name}</h4>
                <p className="text-sm text-gray-600">
                  {student.id} • {student.department}
                </p>
              </div>
              <div className="w-64">
                <select
                  value={assignments[student.id] || ""}
                  onChange={(e) =>
                    setAssignments((prev) => ({
                      ...prev,
                      [student.id]: e.target.value,
                    }))
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                >
                  <option value="">Select Mentor</option>
                  {mentors.map((mentor) => (
                    <option key={mentor.id} value={mentor.id}>
                      {mentor.name} ({mentor.student_count} students) -{" "}
                      {mentor.department}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          ))}
        </div>

        <div className="flex justify-end space-x-3 pt-4 border-t">
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button
            onClick={handleBulkAssign}
            loading={bulkAssignMutation.isLoading}
            className="flex items-center space-x-2"
          >
            <Users className="w-4 h-4" />
            <span>Assign All ({Object.keys(assignments).length})</span>
          </Button>
        </div>
      </div>
    </Modal>
  );
};

export default BulkAssignmentModal;
