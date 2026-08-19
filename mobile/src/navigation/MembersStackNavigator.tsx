import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { EditProfileScreen } from "../screens/members/EditProfileScreen";
import { MemberDetailScreen } from "../screens/members/MemberDetailScreen";
import { MembersListScreen } from "../screens/members/MembersListScreen";
import { colors } from "../theme";
import type { MembersStackParamList } from "./types";

const Stack = createNativeStackNavigator<MembersStackParamList>();

/** Stack da aba Membros: diretório → detalhe do membro → edição do próprio perfil. */
export function MembersStackNavigator() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: colors.background },
        headerTintColor: colors.text,
        headerShadowVisible: false,
      }}
    >
      <Stack.Screen
        name="MembersList"
        component={MembersListScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="MemberDetail"
        component={MemberDetailScreen}
        options={{ title: "Perfil" }}
      />
      <Stack.Screen
        name="EditProfile"
        component={EditProfileScreen}
        options={{ title: "Editar perfil" }}
      />
    </Stack.Navigator>
  );
}