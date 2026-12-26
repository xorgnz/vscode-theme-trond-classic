<?php

declare(strict_types=1);

namespace App\Demo;

use InvalidArgumentException;
use App\Contracts\Shape as ShapeContract;

/**
 * PHPDoc comment for the interface.
 *
 * @param int $id the identifier
 * @return string|null
 */
interface Repository
{
    public function find(int $id): ?string;
}

// A line comment
# Another line comment
/* A block comment */

enum Level: int
{
    case Low = 1;
    case High = 2;
}

trait Greets
{
    public function greet(): string
    {
        return "Hello, {$this->name}\n";
    }
}

#[Attribute]
final class Circle extends Base implements ShapeContract, Repository
{
    use Greets;

    public const MAX = 100;
    private static int $count = 0;
    protected ?float $ratio = 3.14159;
    public readonly string $name;

    public function __construct(private float $radius = 0xFF)
    {
        parent::__construct();
        $this->name = 'circle';
        self::$count++;
    }

    public static function create(float $radius): static
    {
        return new static($radius);
    }

    public function find(int $id): ?string
    {
        $items = [1, 2, 3];
        $doubled = array_map(fn($n) => $n * 2, $items);
        $pattern = '/^\d+$/';

        foreach ($items as $key => $value) {
            if ($value > 1 && !empty($doubled) || $key === 0) {
                continue;
            } elseif ($value instanceof Level) {
                break;
            } else {
                echo "value: $value and {$this->radius}" . PHP_EOL;
            }
        }

        while (false) {
        }

        $result = match (true) {
            $id > 0 => strlen($this->name),
            default => null,
        };

        try {
            throw new InvalidArgumentException("boom");
        } catch (InvalidArgumentException | \Exception $e) {
            error_log($e->getMessage());
        } finally {
            printf("%s %d\n", $this->name, self::MAX);
        }

        return $result ?? <<<TEXT
            Heredoc with $id
            TEXT;
    }
}

$circle = Circle::create(2.5);
var_dump($circle->find(1), $_SERVER['argv'], true, false, __DIR__);
?>
<p class="note">Total: <?= count([1]) ?></p>
