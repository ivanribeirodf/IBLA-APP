import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { EventDetailScreen } from "../screens/events/EventDetailScreen";
import { EventFormScreen } from "../screens/events/EventFormScreen";
import { EventsListScreen } from "../screens/events/EventsListScreen";
import { colors } from "../theme";
import type { EventsStackParamList } from "./types";

const Stack = createNativeStackNavigator<EventsStackParamList>();

/** Stack da aba Eventos: lista → detalhe do evento → criação/edição. */
export function EventsStackNavigator() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: colors.background },
        headerTintColor: colors.text,
        headerShadowVisible: false,
      }}
    >
      <Stack.Screen
        name="EventsList"
        component={EventsListScreen}
        options={{ headerTitle: "" }}
      />
      <Stack.Screen
        name="EventDetail"
        component={EventDetailScreen}
        options={{ title: "Evento" }}
      />
      <Stack.Screen
        name="EventForm"
        component={EventFormScreen}
        options={({ route }) => ({
          title: route.params?.eventId ? "Editar evento" : "Novo evento",
        })}
      />
    </Stack.Navigator>
  );
}