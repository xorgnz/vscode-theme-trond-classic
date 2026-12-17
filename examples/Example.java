package com.example.demo;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.function.Function;
import static java.lang.Math.max;

/**
 * Javadoc comment for the class.
 *
 * @param <T> the element type
 * @author someone
 * @see java.util.List
 */
@SuppressWarnings({"unchecked", "rawtypes"})
public class Example<T extends Comparable<T>> implements Runnable {

    // A line comment
    private static final int MAX = 100;
    private static final double RATIO = 3.14159;
    private static final long BIG = 1_000_000L;
    private static final int HEX = 0xFF;
    private final String name = "Hello, \"world\"\n";
    private final char letter = 'x';
    protected volatile boolean running = true;
    private final List<T> items = new ArrayList<>();

    /* Block comment */
    public enum Level { LOW, MEDIUM, HIGH }

    public interface Visitor<R> {
        R visit(Example<?> node);
    }

    public record Pair<A, B>(A first, B second) {}

    @Override
    public void run() {
        int counter = 0;
        for (int i = 0; i < MAX; i++) {
            if (i % 2 == 0 && counter < 10 || running) {
                counter += i;
            } else if (i == 5) {
                continue;
            } else {
                break;
            }
        }

        while (counter > 0) {
            counter--;
        }

        do {
            counter++;
        } while (counter < 3);

        String text = counter > 5 ? "big" : "small";
        var block = """
            Text block
            with "quotes"
            """;

        switch (Level.valueOf("LOW")) {
            case LOW -> System.out.println("low");
            case MEDIUM, HIGH -> System.out.println("other");
        }

        try {
            Object o = null;
            if (o instanceof String s && !s.isEmpty()) {
                System.out.println(s);
            }
            throw new IllegalStateException("boom");
        } catch (IllegalStateException | IllegalArgumentException e) {
            e.printStackTrace();
        } finally {
            System.out.println("done");
        }
    }

    public <R> Optional<R> map(Function<? super T, ? extends R> mapper, T value) {
        return Optional.ofNullable(value).map(mapper);
    }

    public static synchronized int add(final int a, final int b) {
        return max(a, b) + Math.abs(a - b);
    }

    public static void main(String[] args) throws Exception {
        Example<String> example = new Example<>();
        Map<String, List<Integer>> map = Map.of("a", List.of(1, 2, 3));
        Runnable r = () -> System.out.println(map);
        new Thread(r).start();
        example.run();
    }
}
