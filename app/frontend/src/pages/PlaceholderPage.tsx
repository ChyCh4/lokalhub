import { Paper, Typography, Chip, Stack } from '@mui/material';

interface PlaceholderPageProps {
  title: string;
  owner: string;
  description: string;
}

export function PlaceholderPage({ title, owner, description }: PlaceholderPageProps) {
  return (
    <Paper sx={{ p: 3 }}>
      <Stack
        direction="row"
        sx={{ alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 1, mb: 1.5 }}
      >
        <Typography variant="h5">{title}</Typography>
        <Chip label={`Moduł: ${owner}`} size="small" color="primary" variant="outlined" />
      </Stack>
      <Typography variant="body1" color="text.secondary">
        {description}
      </Typography>
    </Paper>
  );
}