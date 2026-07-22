import React, { useRef, useState } from 'react';
import {
  View,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  TextInput,
  Text,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../types/todo';
import { useTodoStore } from '../store/todoStore';
import { useAppTheme } from '../hooks/useAppTheme';
import { SPACING } from '../constants/theme';
import Header from '../components/Header';
import Input from '../components/Input';
import CustomButton from '../components/CustomButton';

type Props = NativeStackScreenProps<RootStackParamList, 'EditTodo'>;

const TITLE_MAX = 60;
const DESCRIPTION_MAX = 240;

const EditTodoScreen: React.FC<Props> = ({ navigation, route }) => {
  const { todoId } = route.params;
  const { colors } = useAppTheme();
  const getTodoById = useTodoStore(state => state.getTodoById);
  const updateTodo = useTodoStore(state => state.updateTodo);

  const existing = getTodoById(todoId);

  const [title, setTitle] = useState(existing?.title ?? '');
  const [description, setDescription] = useState(existing?.description ?? '');
  const [titleError, setTitleError] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  const descriptionRef = useRef<TextInput>(null);

  if (!existing) {
    return (
      <View style={[styles.flex, styles.centered, { backgroundColor: colors.background }]}>
        <Text style={{ color: colors.textSecondary }}>Todo not found.</Text>
        <CustomButton
          label="Go Back"
          variant="secondary"
          onPress={() => navigation.goBack()}
          style={styles.notFoundButton}
        />
      </View>
    );
  }

  const validate = (): boolean => {
    if (!title.trim()) {
      setTitleError('Title is required');
      return false;
    }
    if (title.trim().length < 3) {
      setTitleError('Title must be at least 3 characters');
      return false;
    }
    setTitleError('');
    return true;
  };

  const handleSave = async () => {
    if (!validate()) return;
    setIsSaving(true);
    try {
      await updateTodo(todoId, { title: title.trim(), description: description.trim() });
      navigation.goBack();
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={[styles.flex, { backgroundColor: colors.background }]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <Header title="Edit Todo" leftIcon="✕" onLeftPress={() => navigation.goBack()} />

      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <Input
          label="Title"
          value={title}
          onChangeText={text => {
            setTitle(text);
            if (titleError) setTitleError('');
          }}
          error={titleError}
          maxLength={TITLE_MAX}
          showCounter
          autoFocus
          returnKeyType="next"
          onSubmitEditing={() => descriptionRef.current?.focus()}
        />

        <Input
          ref={descriptionRef}
          label="Description"
          value={description}
          onChangeText={setDescription}
          maxLength={DESCRIPTION_MAX}
          showCounter
          multiline
          numberOfLines={4}
          style={styles.multiline}
          textAlignVertical="top"
        />
      </ScrollView>

      <View style={styles.footer}>
        <CustomButton
          label="Cancel"
          variant="secondary"
          onPress={() => navigation.goBack()}
          style={styles.footerButton}
        />
        <CustomButton
          label="Save Changes"
          variant="primary"
          onPress={handleSave}
          loading={isSaving}
          style={styles.footerButton}
        />
      </View>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  centered: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.md,
  },
  content: {
    padding: SPACING.md,
  },
  multiline: {
    minHeight: 100,
    paddingTop: SPACING.sm + 4,
  },
  footer: {
    flexDirection: 'row',
    gap: SPACING.md,
    padding: SPACING.md,
  },
  footerButton: {
    flex: 1,
  },
  notFoundButton: {
    minWidth: 140,
  },
});

export default EditTodoScreen;
