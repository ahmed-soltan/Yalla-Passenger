import { useState } from 'react';
import { Platform, Pressable, Text, View } from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';

type DateFieldProps = {
  value?: Date;
  onChange: (date: Date) => void;
  placeholder?: string;
};

export function DateField({ value, onChange, placeholder = 'تاريخ الميلاد' }: DateFieldProps) {
  const [showPicker, setShowPicker] = useState(false);

  return (
    <View>
      <Pressable
        onPress={() => setShowPicker(true)}
        className="min-h-14 w-full flex-row-reverse items-center justify-end rounded-2xl border border-border bg-card px-4">
        <Text
          className={`text-sm ${value ? 'text-foreground' : 'text-muted-foreground'}`}
          style={{ fontFamily: 'Cairo' }}>
          {value ? value.toLocaleDateString('ar-EG') : placeholder}
        </Text>
      </Pressable>

      {showPicker && (
        <DateTimePicker
          value={value ?? new Date(2000, 0, 1)}
          mode="date"
          display={Platform.OS === 'ios' ? 'spinner' : 'calendar'}
          maximumDate={new Date()}
          onChange={(_event, selectedDate) => {
            setShowPicker(false);

            if (selectedDate) {
              onChange(selectedDate);
            }
          }}
        />
      )}
    </View>
  );
}
