import FormTextInput from '@/components/formsComponents/FormTextInput'
import React from 'react'
import { Text, View } from 'react-native'

const Remarks = ({ value, onChange }: any) => {
  return (
    <View className="bg-white rounded-xl border border-gray-200 mt-6 p-3">
      <Text className="text-lg font-semibold mb-2">
        Remarks
      </Text>
      <FormTextInput
        label="Remarks"
        placeholder="Enter remarks"
        value={value}
        keyboardType="default"
        onChangeText={onChange}
      />
    </View>
  )
}

export default Remarks
