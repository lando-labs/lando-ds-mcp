/**
 * Code Examples Resource
 * Provides complete code examples for common patterns
 */

export function codeExamples(pattern: string): string {
  const examples: Record<string, string> = {
    'login-form': `import { Input, Button, Checkbox, Card, CardBody } from '@lando-labs/lando-ds'
import { useState } from 'react'

export function LoginForm() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [remember, setRemember] = useState(false)
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    // Your login logic here
  }

  return (
    <Card variant="elevated" style={{ maxWidth: '400px' }}>
      <CardBody>
        <h2>Sign In</h2>
        <form onSubmit={handleSubmit}>
          <Input
            label="Email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            placeholder="you@example.com"
          />

          <Input
            label="Password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            placeholder="Enter your password"
          />

          <Checkbox
            checked={remember}
            onChange={setRemember}
            label="Remember me"
          />

          <Button
            type="submit"
            variant="primary"
            fullWidth
            loading={loading}
          >
            Sign In
          </Button>
        </form>
      </CardBody>
    </Card>
  )
}`,

    'card-grid': `import { Card, CardHeader, CardBody, CardFooter, Button, Badge } from '@lando-labs/lando-ds'

interface Product {
  id: string
  title: string
  description: string
  price: number
  status: 'new' | 'sale' | 'out-of-stock'
}

export function ProductGrid({ products }: { products: Product[] }) {
  return (
    <div style={{
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
      gap: 'var(--spacing-4)'
    }}>
      {products.map(product => (
        <Card key={product.id} variant="elevated">
          <CardHeader>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3>{product.title}</h3>
              {product.status === 'new' && <Badge variant="primary">New</Badge>}
              {product.status === 'sale' && <Badge variant="success">Sale</Badge>}
              {product.status === 'out-of-stock' && <Badge variant="danger">Out of Stock</Badge>}
            </div>
          </CardHeader>

          <CardBody>
            <p>{product.description}</p>
            <p style={{ fontSize: 'var(--font-size-xl)', fontWeight: 'bold', marginTop: 'var(--spacing-4)' }}>
              \${product.price}
            </p>
          </CardBody>

          <CardFooter>
            <Button variant="primary" fullWidth disabled={product.status === 'out-of-stock'}>
              {product.status === 'out-of-stock' ? 'Out of Stock' : 'Add to Cart'}
            </Button>
          </CardFooter>
        </Card>
      ))}
    </div>
  )
}`,

    'user-profile': `import { Avatar, Card, CardBody, Badge, Button } from '@lando-labs/lando-ds'

interface User {
  name: string
  email: string
  avatar?: string
  role: string
  status: 'online' | 'offline' | 'busy' | 'away'
  bio: string
}

export function UserProfile({ user }: { user: User }) {
  return (
    <Card variant="elevated" style={{ maxWidth: '600px' }}>
      <CardBody>
        <div style={{ display: 'flex', gap: 'var(--spacing-4)', alignItems: 'start' }}>
          <Avatar
            src={user.avatar}
            initials={user.name.split(' ').map(n => n[0]).join('')}
            size="2xl"
            status={user.status}
            gradient
          />

          <div style={{ flex: 1 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-2)' }}>
              <h2>{user.name}</h2>
              <Badge variant="info">{user.role}</Badge>
            </div>

            <p style={{ color: 'var(--color-text-secondary)' }}>{user.email}</p>

            <p style={{ marginTop: 'var(--spacing-4)' }}>{user.bio}</p>

            <div style={{ marginTop: 'var(--spacing-6)', display: 'flex', gap: 'var(--spacing-2)' }}>
              <Button variant="primary">Edit Profile</Button>
              <Button variant="outline">Message</Button>
            </div>
          </div>
        </div>
      </CardBody>
    </Card>
  )
}`,

    'settings-page': `import { Switch, Input, Button, Card, CardBody, Alert } from '@lando-labs/lando-ds'
import { useState } from 'react'

export function SettingsPage() {
  const [notifications, setNotifications] = useState(true)
  const [darkMode, setDarkMode] = useState(false)
  const [email, setEmail] = useState('')
  const [saved, setSaved] = useState(false)

  const handleSave = () => {
    // Save settings
    setSaved(true)
    setTimeout(() => setSaved(false), 3000)
  }

  return (
    <div style={{ maxWidth: '800px', margin: '0 auto' }}>
      <h1>Settings</h1>

      {saved && (
        <Alert variant="success" closable onClose={() => setSaved(false)}>
          Your settings have been saved successfully
        </Alert>
      )}

      <Card variant="outlined" style={{ marginTop: 'var(--spacing-6)' }}>
        <CardBody>
          <h2>Preferences</h2>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-6)' }}>
            <Switch
              checked={notifications}
              onChange={setNotifications}
              label="Enable email notifications"
              size="lg"
            />

            <Switch
              checked={darkMode}
              onChange={setDarkMode}
              label="Dark mode"
              size="lg"
            />

            <Input
              label="Email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              helperText="We'll never share your email"
            />

            <Button variant="primary" onClick={handleSave}>
              Save Settings
            </Button>
          </div>
        </CardBody>
      </Card>
    </div>
  )
}`,

    'data-table': `import { Card, CardBody, Badge, Spinner } from '@lando-labs/lando-ds'

interface TableRow {
  id: string
  name: string
  status: 'active' | 'inactive' | 'pending'
  date: string
}

export function DataTable({ data, loading }: { data: TableRow[], loading?: boolean }) {
  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', padding: 'var(--spacing-8)' }}>
        <Spinner size="lg" label="Loading data..." />
      </div>
    )
  }

  return (
    <Card variant="outlined">
      <CardBody padding="none">
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead style={{
            background: 'var(--color-neutral-50)',
            borderBottom: '1px solid var(--color-border-default)'
          }}>
            <tr>
              <th style={{ padding: 'var(--spacing-4)', textAlign: 'left' }}>Name</th>
              <th style={{ padding: 'var(--spacing-4)', textAlign: 'left' }}>Status</th>
              <th style={{ padding: 'var(--spacing-4)', textAlign: 'left' }}>Date</th>
            </tr>
          </thead>
          <tbody>
            {data.map(row => (
              <tr
                key={row.id}
                style={{ borderBottom: '1px solid var(--color-border-subtle)' }}
              >
                <td style={{ padding: 'var(--spacing-4)' }}>{row.name}</td>
                <td style={{ padding: 'var(--spacing-4)' }}>
                  <Badge
                    variant={
                      row.status === 'active' ? 'success' :
                      row.status === 'pending' ? 'warning' :
                      'default'
                    }
                  >
                    {row.status}
                  </Badge>
                </td>
                <td style={{ padding: 'var(--spacing-4)', color: 'var(--color-text-secondary)' }}>
                  {row.date}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </CardBody>
    </Card>
  )
}`
  }

  return examples[pattern] || `// Example pattern '${pattern}' not found\n// Available patterns: ${Object.keys(examples).join(', ')}`
}
