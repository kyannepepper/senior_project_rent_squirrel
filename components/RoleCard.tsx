import { Image, StyleSheet, Text, View } from 'react-native';

type RoleCardProps = {
  role: string;
  description: string;
  imageSource: any; 
};

export default function RoleCard({ role, description, imageSource }: RoleCardProps) {
  return (
    <View style={styles.container}>
      <Image source={imageSource} style={styles.image} />

      <View style={styles.textOverlay}>
        <Text style={styles.role}>{role}</Text>
        <Text style={styles.description}>{description}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'relative',
    width: '100%',
    height: 200,
    borderRadius: 5,
    overflow: 'hidden',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  textOverlay: {
    position: "absolute",
    bottom: 0,
    width: "100%",
    backgroundColor: "#000000b9",
    padding: 15,
    borderBottomLeftRadius: 5,
    borderBottomRightRadius: 5,
  },
  role: {
    color: "#fff",
    fontSize: 25,
    fontWeight: "700",
  },
  description: {
    color: "#e4e4e4ff",
    fontSize: 13,
    fontWeight: "300",
    marginTop: 5
  },
});
