import CustomPagination from "@/components/custom/CustomPagination";
import CustomTable from "@/components/custom/CustomTable";
import EmptyState from "@/components/custom/EmptyState";
import React from "react";
import { View } from "react-native";
import { getJoinProgramsActions } from "./handleJoinProgramsTableAction";
import { getJoinProgramsColumns } from "./joinProgramsColumns";

interface Props {
  currentPage: number;
  totalPages: number;
  pageSize: number;
  data: any[];
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
  handleJoinProgramsTableAction: (type: string, row: any) => void;
}

const JoinProgramTable: React.FC<Props> = ({
  currentPage,
  totalPages,
  pageSize,
  data,
  onPageChange,
  onPageSizeChange,
  handleJoinProgramsTableAction,
}) => {
  return (
    <>
      <CustomPagination
        currentPage={currentPage}
        totalPages={totalPages}
        pageSize={pageSize}
        onPageChange={onPageChange}
        onPageSizeChange={(size: any) => {
          onPageSizeChange(size);
        }}
      />

      <View className="bg-white rounded-xl border border-gray-200 mt-6">
        {data?.length !== 0 ? (
          <CustomTable
            enableTooltip={false}
            columns={getJoinProgramsColumns}
            data={data}
            getCustomActions={(row) =>
              getJoinProgramsActions(row, (type: string, row: any) => {
                handleJoinProgramsTableAction(type, row);
              })
            }
          />
        ) : (
          <EmptyState message="No Have Any Joined Programs" />
        )}
      </View>
    </>
  );
};

export default JoinProgramTable;
