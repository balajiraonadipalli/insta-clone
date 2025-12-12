import React, { useState } from 'react';
import {
  View,
  Text,
  Modal,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Image,
  StyleSheet
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

interface Comment {
  id: string;
  username: string;
  userImage: string;
  text: string;
  createdAt: Date;
}

interface CommentModalProps {
  visible: boolean;
  onClose: () => void;
  postId: string;
  comments: Comment[];
}

export default function CommentModal({ visible, onClose, postId, comments }: CommentModalProps) {
  const [newComment, setNewComment] = useState('');

  const handleAddComment = () => {
    if (newComment.trim()) {
      // Add comment logic here
      console.log('Adding comment:', newComment);
      setNewComment('');
    }
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={false}
      onRequestClose={onClose}
    >
      <SafeAreaView className="flex-1 bg-white">
        {/* Header */}
        <View className="flex-row items-center justify-between px-4 py-3 border-b border-gray-200">
          <Text className="text-lg font-semibold">Comments</Text>
          <TouchableOpacity onPress={onClose}>
            <Ionicons name="close" size={28} color="#000" />
          </TouchableOpacity>
        </View>

        {/* Comments List */}
        <ScrollView className="flex-1 px-4 py-2">
          {comments.length === 0 ? (
            <View className="items-center justify-center py-20">
              <Ionicons name="chatbubble-outline" size={64} color="#ccc" />
              <Text className="text-gray-400 mt-4 text-lg">No comments yet</Text>
              <Text className="text-gray-400 mt-2">Be the first to comment!</Text>
            </View>
          ) : (
            comments.map((comment) => (
              <View key={comment.id} className="flex-row mb-4">
                <Image
                  source={{ uri: comment.userImage }}
                  className="w-10 h-10 rounded-full mr-3"
                  style={{ width: 40, height: 40 }}
                />
                <View className="flex-1">
                  <View className="flex-row items-center mb-1">
                    <Text className="font-semibold mr-2">{comment.username}</Text>
                    <Text className="text-sm text-gray-500">
                      {comment.createdAt.toLocaleDateString()}
                    </Text>
                  </View>
                  <Text>{comment.text}</Text>
                </View>
              </View>
            ))
          )}
        </ScrollView>

        {/* Comment Input */}
        <View className="border-t border-gray-200 px-4 py-3">
          <View className="flex-row items-center">
            <Image
              source={{ uri: 'https://i.pravatar.cc/150?img=1' }}
              className="w-8 h-8 rounded-full mr-2"
              style={{ width: 32, height: 32 }}
            />
            <TextInput
              placeholder="Add a comment..."
              placeholderTextColor="#999"
              value={newComment}
              onChangeText={setNewComment}
              className="flex-1 text-base"
              multiline
            />
            <TouchableOpacity
              onPress={handleAddComment}
              disabled={!newComment.trim()}
              className={!newComment.trim() ? 'opacity-50' : ''}
            >
              <Text className="text-blue-500 font-semibold">Post</Text>
            </TouchableOpacity>
          </View>
        </View>
      </SafeAreaView>
    </Modal>
  );
}

