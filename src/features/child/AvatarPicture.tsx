import { Image } from 'react-native';
import { avatarImage } from './avatar';

/** The child's animal friend as a picture. Decorative: the name next to it says who it is. */
export function Avatar({ id, size }: { id: string | undefined; size: number }) {
  return (
    <Image
      source={avatarImage(id)}
      style={{ width: size, height: size }}
      resizeMode="contain"
      accessible={false}
      importantForAccessibility="no"
    />
  );
}
