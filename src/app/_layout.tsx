import { useCallback, useEffect, useRef, useState } from 'react';
import { Animated, Easing, Pressable, StyleSheet, Text, View } from 'react-native';

const GIFTS = ['Піца 🍕', 'Автомат по сесії 🎓', 'Котик 🐱', 'Вихідний 😴', 'Шкарпетки 🧦'];
export default function Router() {
  const [answer, setAnswer] = useState('Тут зʼявиться твій подарунок');
  const progress = useRef(new Animated.Value(1)).current;
  const shakeProgress = useRef(new Animated.Value(0)).current;
  const answerProgress = useRef(new Animated.Value(0)).current;
  const breathLoopRef = useRef<Animated.CompositeAnimation | null>(null);
  const confettiProgress = [
    useRef(new Animated.Value(0)).current,
    useRef(new Animated.Value(0)).current,
    useRef(new Animated.Value(0)).current,
    useRef(new Animated.Value(0)).current,
    useRef(new Animated.Value(0)).current,
  ];

  const startBreathLoop = useCallback(() => {
    breathLoopRef.current?.stop();
    breathLoopRef.current = Animated.loop(
      Animated.sequence([
        Animated.timing(progress, {
          toValue: 0.9,
          duration: 900,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(progress, {
          toValue: 1,
          duration: 900,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ])
    );
    breathLoopRef.current.start();
  }, [progress]);

  useEffect(() => {
    startBreathLoop();
    return () => breathLoopRef.current?.stop();
  }, [startBreathLoop]);

  const openGift = () => {
    breathLoopRef.current?.stop();
    confettiProgress.forEach((value) => value.setValue(0));
    answerProgress.setValue(0);
    shakeProgress.setValue(0);
    setAnswer(GIFTS[Math.floor(Math.random() * GIFTS.length)]);

    const confettiAnimations = confettiProgress.map((value, index) =>
      Animated.timing(value, {
        toValue: 1,
        duration: 850,
        delay: index * 70,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      })
    );

    Animated.parallel([
      Animated.sequence([
        Animated.timing(progress, {
          toValue: 0.7,
          duration: 120,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.spring(progress, {
          toValue: 1.1,
          friction: 4,
          tension: 80,
          useNativeDriver: true,
        }),
        Animated.spring(progress, {
          toValue: 1,
          friction: 5,
          tension: 50,
          useNativeDriver: true,
        }),
      ]),
      Animated.sequence([
        Animated.timing(shakeProgress, { toValue: 1, duration: 70, useNativeDriver: true }),
        Animated.timing(shakeProgress, { toValue: -1, duration: 70, useNativeDriver: true }),
        Animated.timing(shakeProgress, { toValue: 1, duration: 70, useNativeDriver: true }),
        Animated.timing(shakeProgress, { toValue: 0, duration: 70, useNativeDriver: true }),
      ]),
      ...confettiAnimations,
      Animated.sequence([
        Animated.delay(220),
        Animated.timing(answerProgress, {
          toValue: 1,
          duration: 400,
          useNativeDriver: true,
        }),
      ]),
    ]).start(({ finished }) => {
      if (finished) startBreathLoop();
    });
  };

  const pressGift = () => {
    breathLoopRef.current?.stop();
    Animated.timing(progress, {
      toValue: 0.78,
      duration: 120,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
  };

  const boxTranslateX = shakeProgress.interpolate({
    inputRange: [-1, 1],
    outputRange: [-9, 9],
  });
  const boxRotate = shakeProgress.interpolate({
    inputRange: [-1, 0, 1],
    outputRange: ['-4deg', '0deg', '4deg'],
  });
  const answerScale = answerProgress.interpolate({
    inputRange: [0, 1],
    outputRange: [0.7, 1],
  });
  const answerOpacity = answerProgress.interpolate({
    inputRange: [0, 0.55, 1],
    outputRange: [0, 0.8, 1],
  });
  const answerTranslateY = answerProgress.interpolate({
    inputRange: [0, 1],
    outputRange: [45, 0],
  });

  const confetti = [
    { x: -78, y: -82, symbol: '🎊', style: styles.confettiOne },
    { x: 82, y: -66, symbol: '✨', style: styles.confettiTwo },
    { x: -96, y: 34, symbol: '🎉', style: styles.confettiThree },
    { x: 98, y: 48, symbol: '🎊', style: styles.confettiFour },
    { x: 16, y: -112, symbol: '⭐', style: styles.confettiFive },
  ];

  return (
    <View style={styles.container}>
      <View style={styles.heading}>
        <Text style={styles.eyebrow}>ТВОЄ МАЛЕНЬКЕ ЧУДО</Text>
        <Text style={styles.title}>Що всередині подарунка?</Text>
        <Text style={styles.subtitle}>Зроби бажання та відкрий його</Text>
      </View>

      <View style={styles.stage}>
        {confetti.map((item, index) => {
          const value = confettiProgress[index];
          const translateX = value.interpolate({
            inputRange: [0, 1],
            outputRange: [0, item.x],
          });
          const translateY = value.interpolate({
            inputRange: [0, 1],
            outputRange: [0, item.y],
          });
          const rotate = value.interpolate({
            inputRange: [0, 1],
            outputRange: ['0deg', `${index * 95 + 45}deg`],
          });
          const opacity = value.interpolate({
            inputRange: [0, 0.15, 0.8, 1],
            outputRange: [0, 1, 1, 0],
          });

          return (
            <Animated.Text
              key={index}
              style={[
                styles.confetti,
                item.style,
                {
                  opacity,
                  transform: [
                    { translateX },
                    { translateY },
                    { rotate },
                    { scale: value.interpolate({ inputRange: [0, 0.5, 1], outputRange: [0.4, 1.25, 0.8] }) },
                  ],
                },
              ]}
            >
              {item.symbol}
            </Animated.Text>
          );
        })}

        <Animated.View
          style={[
            styles.giftWrap,
            {
              transform: [
                { scale: progress },
                { translateX: boxTranslateX },
                { rotate: boxRotate },
              ],
            },
          ]}
        >
          <Pressable
            onPressIn={pressGift}
            onPressOut={openGift}
            style={({ pressed }) => [styles.pressable, pressed && styles.pressed]}
          >
            <View style={styles.gift}>
              <Text style={styles.giftEmoji}>🎁</Text>
            </View>
          </Pressable>
        </Animated.View>

        <Animated.View
          style={[
            styles.answerCard,
            {
              opacity: answerOpacity,
              transform: [
                { translateY: answerTranslateY },
                { scale: answerScale },
              ],
            },
          ]}
        >
          <Text style={styles.answer}>{answer}</Text>
        </Animated.View>
      </View>

      <Text style={styles.hint}>Торкнись подарунок, щоб відкрити</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 24,
    paddingHorizontal: 28,
    paddingVertical: 40,
    backgroundColor: '#fff7ed',
  },
  heading: {
    alignItems: 'center',
    gap: 8,
  },
  eyebrow: {
    color: '#dc2626',
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 3,
  },
  title: {
    color: '#431407',
    fontSize: 28,
    fontWeight: '900',
    textAlign: 'center',
  },
  subtitle: {
    color: '#9a6b43',
    fontSize: 15,
    lineHeight: 22,
    textAlign: 'center',
  },
  stage: {
    width: 280,
    height: 290,
    alignItems: 'center',
    justifyContent: 'flex-end',
  },
  giftWrap: {
    width: 220,
    height: 220,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressable: {
    borderRadius: 110,
  },
  pressed: {
    opacity: 0.9,
  },
  gift: {
    width: 220,
    height: 220,
    borderRadius: 110,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#fed7aa',
    borderWidth: 5,
    borderColor: '#fff',
    shadowColor: '#ea580c',
    shadowOffset: { width: 0, height: 14 },
    shadowOpacity: 0.22,
    shadowRadius: 20,
    elevation: 10,
  },
  giftEmoji: {
    fontSize: 126,
  },
  answerCard: {
    position: 'absolute',
    top: 0,
    zIndex: 3,
    maxWidth: 250,
    minHeight: 54,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 18,
    paddingHorizontal: 18,
    paddingVertical: 12,
    backgroundColor: '#ffffff',
    borderWidth: 2,
    borderColor: '#fed7aa',
    shadowColor: '#7c2d12',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.12,
    shadowRadius: 12,
    elevation: 8,
  },
  answer: {
    color: '#9a3412',
    fontSize: 19,
    fontWeight: '900',
    textAlign: 'center',
  },
  confetti: {
    position: 'absolute',
    zIndex: 4,
    fontSize: 26,
  },
  confettiOne: { top: 125, left: 126 },
  confettiTwo: { top: 118, left: 126 },
  confettiThree: { top: 130, left: 126 },
  confettiFour: { top: 130, left: 126 },
  confettiFive: { top: 126, left: 126 },
  hint: {
    color: '#9a6b43',
    fontSize: 13,
    fontWeight: '700',
  },
});
